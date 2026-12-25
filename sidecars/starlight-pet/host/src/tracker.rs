//! Read-only host window & composer tracker (zero injection, zero CDP).
//!
//! On Windows, locates the visible Google Antigravity window using standard Win32
//! APIs (`EnumWindows`, `DwmGetWindowAttribute`) and optionally queries its bottom
//! composer bounding box via read-only COM UI Automation (`IUIAutomation`).

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AnchorRect {
    /// Native window handle (HWND on Windows) of the tracked Antigravity window
    pub hwnd: isize,
    /// Physical left X of the overlay band
    pub x: i32,
    /// Physical top Y of the composer rim (pet stands on this line)
    pub rim_y: i32,
    /// Physical width available for the patrol stage
    pub width: i32,
    /// True if Antigravity is currently the foreground window
    pub focused: bool,
}

#[cfg(windows)]
pub mod platform {
    use super::AnchorRect;
    use std::ffi::OsString;
    use std::os::windows::ffi::OsStringExt;
    use std::time::{Duration, Instant};

    use windows::core::VARIANT;
    use windows::Win32::Foundation::{BOOL, HWND, LPARAM, RECT};
    use windows::Win32::Graphics::Dwm::{
        DwmGetWindowAttribute, DWMWA_CLOAKED, DWMWA_EXTENDED_FRAME_BOUNDS,
    };
    use windows::Win32::System::Com::{
        CoCreateInstance, CoInitializeEx, CLSCTX_INPROC_SERVER, COINIT_APARTMENTTHREADED,
    };
    use windows::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, WaitForSingleObject, INFINITE,
        PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_SYNCHRONIZE,
    };
    use windows::Win32::UI::Accessibility::{
        CUIAutomation, IUIAutomation, TreeScope_Descendants, UIA_ControlTypePropertyId,
        UIA_DocumentControlTypeId, UIA_EditControlTypeId,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        EnumWindows, GetForegroundWindow, GetWindow, GetWindowLongPtrW, GetWindowRect,
        GetWindowTextLengthW, GetWindowTextW, GetWindowThreadProcessId, IsIconic,
        IsWindowVisible, SetWindowLongPtrW, SetWindowPos, GWL_EXSTYLE, GW_HWNDPREV, HWND_TOPMOST,
        SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOSIZE, WS_EX_LAYERED, WS_EX_NOACTIVATE, WS_EX_TOOLWINDOW,
        WS_EX_TRANSPARENT,
    };

    pub struct Tracker {
        own_pid: u32,
        uia: Option<IUIAutomation>,
        last_uia_probe: Instant,
        last_win_rect: RECT,
        cached_composer: Option<RECT>,
    }

    impl Tracker {
        pub fn new() -> Self {
            let uia = unsafe {
                let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
                CoCreateInstance::<_, IUIAutomation>(&CUIAutomation, None, CLSCTX_INPROC_SERVER).ok()
            };
            Self {
                own_pid: std::process::id(),
                uia,
                last_uia_probe: Instant::now() - Duration::from_secs(10),
                last_win_rect: RECT::default(),
                cached_composer: None,
            }
        }

        pub fn find_anchor(&mut self) -> Option<AnchorRect> {
            let fg = unsafe { GetForegroundWindow() };
            let hwnd = find_antigravity_window(self.own_pid, fg)?;

            unsafe {
                if IsIconic(hwnd).as_bool() || !IsWindowVisible(hwnd).as_bool() {
                    return None;
                }
            }

            let win_rect = get_frame_rect(hwnd)?;
            let win_w = win_rect.right - win_rect.left;
            let win_h = win_rect.bottom - win_rect.top;
            if win_w < 320 || win_h < 240 {
                return None;
            }

            let rect_changed = win_rect != self.last_win_rect;
            if rect_changed || self.last_uia_probe.elapsed() >= Duration::from_millis(600) {
                self.last_win_rect = win_rect;
                self.last_uia_probe = Instant::now();
                self.cached_composer = self.probe_composer_rect(hwnd, win_rect);
            }

            let focused = hwnd == fg;
            let hwnd_raw = hwnd.0 as isize;
            if let Some(comp) = self.cached_composer {
                let comp_w = (comp.right - comp.left).clamp(320, 960);
                let pad_x = ((comp.right - comp.left) - comp_w) / 2;
                return Some(AnchorRect {
                    hwnd: hwnd_raw,
                    x: comp.left + pad_x,
                    rim_y: comp.top,
                    width: comp_w,
                    focused,
                });
            }

            // Fallback: anchor neatly centered above the bottom composer rim
            let stage_w = ((win_w as f32 * 0.50) as i32).clamp(440, 800);
            let center_x = win_rect.left + win_w / 2;
            let x = (center_x - stage_w / 2).clamp(win_rect.left + 20, win_rect.right - stage_w - 20);
            let rim_y = win_rect.bottom - 108;
            Some(AnchorRect {
                hwnd: hwnd_raw,
                x,
                rim_y,
                width: stage_w,
                focused,
            })
        }

        fn probe_composer_rect(&self, hwnd: HWND, win_rect: RECT) -> Option<RECT> {
            let uia = self.uia.as_ref()?;
            unsafe {
                let root = uia.ElementFromHandle(hwnd).ok()?;
                let edit_cond = uia
                    .CreatePropertyCondition(
                        UIA_ControlTypePropertyId,
                        &VARIANT::from(UIA_EditControlTypeId.0 as i32),
                    )
                    .ok()?;
                let doc_cond = uia
                    .CreatePropertyCondition(
                        UIA_ControlTypePropertyId,
                        &VARIANT::from(UIA_DocumentControlTypeId.0 as i32),
                    )
                    .ok()?;
                let cond = uia.CreateOrCondition(&edit_cond, &doc_cond).ok()?;
                let list = root.FindAll(TreeScope_Descendants, &cond).ok()?;
                let count = list.Length().ok()?;

                let win_h = win_rect.bottom - win_rect.top;
                let win_w = win_rect.right - win_rect.left;
                let min_top = win_rect.top + (win_h * 45) / 100;

                let mut best: Option<RECT> = None;
                let mut best_score: i32 = i32::MIN;

                // Cap traversal to keep CPU tiny on dense accessibility trees
                for i in 0..count.min(48) {
                    let Ok(el) = list.GetElement(i) else { continue };
                    let Ok(r) = el.CurrentBoundingRectangle() else { continue };
                    let w = r.right - r.left;
                    let h = r.bottom - r.top;

                    // Composer is a wide box in the lower half of the window (not the entire window)
                    if w < 240 || w > (win_w * 92) / 100 || h < 24 || h > 360 {
                        continue;
                    }
                    if r.top < min_top || r.bottom > win_rect.bottom + 8 {
                        continue;
                    }

                    // Prefer lowest, reasonably wide input box near the bottom of the pane
                    let score = r.bottom * 2 + w / 4;
                    if score > best_score {
                        best_score = score;
                        best = Some(r);
                    }
                }
                best
            }
        }
    }

    /// Returns true if any visible, non-cloaked, non-click-through window above
    /// `agy_hwnd` in the Win32 Z-order overlaps at least 10% of the pet rectangle.
    pub fn is_occluded_above(agy_hwnd_raw: isize, pet_l: i32, pet_t: i32, pet_r: i32, pet_b: i32) -> bool {
        if agy_hwnd_raw == 0 {
            return false;
        }
        let own_pid = std::process::id();
        let pet_area = ((pet_r - pet_l).max(1) as i64) * ((pet_b - pet_t).max(1) as i64);
        let mut cur = HWND(agy_hwnd_raw as *mut core::ffi::c_void);

        unsafe {
            for _ in 0..128 {
                let Ok(prev) = GetWindow(cur, GW_HWNDPREV) else { break };
                if prev.0.is_null() {
                    break;
                }
                cur = prev;

                if !IsWindowVisible(cur).as_bool() || IsIconic(cur).as_bool() {
                    continue;
                }

                let mut pid: u32 = 0;
                GetWindowThreadProcessId(cur, Some(&mut pid));
                if pid == 0 || pid == own_pid {
                    continue;
                }

                // Skip cloaked UWP / other-virtual-desktop windows
                let mut cloaked: u32 = 0;
                if DwmGetWindowAttribute(
                    cur,
                    DWMWA_CLOAKED,
                    (&mut cloaked as *mut u32).cast(),
                    std::mem::size_of::<u32>() as u32,
                )
                .is_ok()
                    && cloaked != 0
                {
                    continue;
                }

                // Skip click-through transparent overlays
                let ex = GetWindowLongPtrW(cur, GWL_EXSTYLE) as u32;
                if (ex & WS_EX_TRANSPARENT.0) != 0 && (ex & WS_EX_LAYERED.0) != 0 {
                    continue;
                }

                let Some(r) = get_frame_rect(cur) else { continue };
                if (r.right - r.left) < 40 || (r.bottom - r.top) < 40 {
                    continue;
                }

                let ix = (r.right.min(pet_r) - r.left.max(pet_l)).max(0) as i64;
                let iy = (r.bottom.min(pet_b) - r.top.max(pet_t)).max(0) as i64;
                if ix * iy * 10 >= pet_area {
                    return true;
                }
            }
        }
        false
    }

    pub fn apply_overlay_ex_style(hwnd_raw: isize) {
        let hwnd = HWND(hwnd_raw as *mut core::ffi::c_void);
        unsafe {
            let ex = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);
            let next = ex | (WS_EX_NOACTIVATE.0 as isize) | (WS_EX_TOOLWINDOW.0 as isize);
            let _ = SetWindowLongPtrW(hwnd, GWL_EXSTYLE, next);
            let _ = SetWindowPos(
                hwnd,
                HWND_TOPMOST,
                0,
                0,
                0,
                0,
                SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
            );
        }
    }

    pub fn ensure_topmost(hwnd_raw: isize) {
        let hwnd = HWND(hwnd_raw as *mut core::ffi::c_void);
        unsafe {
            let _ = SetWindowPos(
                hwnd,
                HWND_TOPMOST,
                0,
                0,
                0,
                0,
                SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
            );
        }
    }

    pub fn wait_for_parent_exit(parent_pid: u32) {
        unsafe {
            if let Ok(handle) = OpenProcess(PROCESS_SYNCHRONIZE, false, parent_pid) {
                let _ = WaitForSingleObject(handle, INFINITE);
                let _ = windows::Win32::Foundation::CloseHandle(handle);
            }
        }
    }

    fn get_frame_rect(hwnd: HWND) -> Option<RECT> {
        let mut r = RECT::default();
        unsafe {
            if DwmGetWindowAttribute(
                hwnd,
                DWMWA_EXTENDED_FRAME_BOUNDS,
                (&mut r as *mut RECT).cast(),
                std::mem::size_of::<RECT>() as u32,
            )
            .is_ok()
            {
                return Some(r);
            }
            if GetWindowRect(hwnd, &mut r).is_ok() {
                return Some(r);
            }
        }
        None
    }

    struct EnumCtx {
        own_pid: u32,
        fg: HWND,
        found_fg: Option<HWND>,
        found_any: Option<HWND>,
    }

    fn find_antigravity_window(own_pid: u32, fg: HWND) -> Option<HWND> {
        let mut ctx = EnumCtx {
            own_pid,
            fg,
            found_fg: None,
            found_any: None,
        };
        unsafe {
            let _ = EnumWindows(Some(enum_cb), LPARAM(&mut ctx as *mut EnumCtx as isize));
        }
        ctx.found_fg.or(ctx.found_any)
    }

    unsafe extern "system" fn enum_cb(hwnd: HWND, lparam: LPARAM) -> BOOL {
        let ctx = &mut *(lparam.0 as *mut EnumCtx);
        if !IsWindowVisible(hwnd).as_bool() {
            return BOOL(1);
        }

        let mut pid: u32 = 0;
        GetWindowThreadProcessId(hwnd, Some(&mut pid));
        if pid == 0 || pid == ctx.own_pid {
            return BOOL(1);
        }

        if is_antigravity_window(hwnd, pid) {
            if hwnd == ctx.fg {
                ctx.found_fg = Some(hwnd);
                return BOOL(0);
            }
            if ctx.found_any.is_none() {
                ctx.found_any = Some(hwnd);
            }
        }
        BOOL(1)
    }

    unsafe fn is_antigravity_window(hwnd: HWND, pid: u32) -> bool {
        // Primary check: executable name contains "antigravity"
        if let Ok(handle) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) {
            let mut buf = [0u16; 512];
            let mut len = buf.len() as u32;
            let ok = QueryFullProcessImageNameW(
                handle,
                PROCESS_NAME_WIN32,
                windows::core::PWSTR(buf.as_mut_ptr()),
                &mut len,
            )
            .is_ok();
            let _ = windows::Win32::Foundation::CloseHandle(handle);
            if ok && len > 0 {
                let exe = OsString::from_wide(&buf[..len as usize])
                    .to_string_lossy()
                    .to_lowercase();
                if exe.ends_with("antigravity.exe") || exe.contains("\\antigravity\\") {
                    // Exclude tiny hidden helper windows
                    if let Some(r) = get_frame_rect(hwnd) {
                        if (r.right - r.left) >= 320 && (r.bottom - r.top) >= 240 {
                            return true;
                        }
                    }
                }
            }
        }

        // Secondary fallback: window title contains "Antigravity"
        let len = GetWindowTextLengthW(hwnd);
        if len > 0 && len < 256 {
            let mut buf = vec![0u16; (len + 1) as usize];
            let got = GetWindowTextW(hwnd, &mut buf);
            if got > 0 {
                let title = String::from_utf16_lossy(&buf[..got as usize]);
                if title.contains("Antigravity") && !title.contains("Gemini Starlight Companion") {
                    if let Some(r) = get_frame_rect(hwnd) {
                        if (r.right - r.left) >= 320 && (r.bottom - r.top) >= 240 {
                            return true;
                        }
                    }
                }
            }
        }
        false
    }
}

#[cfg(not(windows))]
pub mod platform {
    use super::AnchorRect;

    pub struct Tracker;
    impl Tracker {
        pub fn new() -> Self {
            Self
        }
        pub fn find_anchor(&mut self) -> Option<AnchorRect> {
            Some(AnchorRect {
                hwnd: 0,
                x: 240,
                rim_y: 720,
                width: 760,
                focused: true,
            })
        }
    }
    pub fn is_occluded_above(_agy_hwnd_raw: isize, _l: i32, _t: i32, _r: i32, _b: i32) -> bool {
        false
    }
    pub fn apply_overlay_ex_style(_hwnd_raw: isize) {}
    pub fn ensure_topmost(_hwnd_raw: isize) {}
    pub fn wait_for_parent_exit(_parent_pid: u32) {
        std::thread::park();
    }
}
