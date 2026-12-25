#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod tracker;

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime};
use tauri::http::{Method, Response, StatusCode};
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::{Emitter, Manager, PhysicalPosition, PhysicalSize};

const STAGE_HEIGHT_LOGICAL: f64 = 210.0;

#[derive(Debug, Clone)]
struct SharedControl {
    visible: bool,
    auto_follow_hooks: bool,
    mode: String,
    theme: String,
    scale: f64,
    nudge_x: i32,
    nudge_y: i32,
}

impl Default for SharedControl {
    fn default() -> Self {
        Self {
            visible: true,
            auto_follow_hooks: true,
            mode: "patrol".to_string(),
            theme: "dark".to_string(),
            scale: 1.0,
            nudge_x: 0,
            nudge_y: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize)]
struct PetStatePayload {
    mode: String,
    theme: String,
    scale: f64,
    manual: bool,
}

#[derive(Debug, Deserialize)]
struct HookStateFile {
    state: Option<String>,
}

struct CliArgs {
    assets_dir: PathBuf,
    state_file: Option<PathBuf>,
    parent_pid: Option<u32>,
    standalone_demo: bool,
}

fn parse_args() -> CliArgs {
    let args: Vec<String> = std::env::args().collect();
    let mut assets_dir: Option<PathBuf> = std::env::var_os("STARLIGHT_ASSETS_DIR").map(PathBuf::from);
    let mut state_file: Option<PathBuf> = std::env::var_os("STARLIGHT_STATE_FILE").map(PathBuf::from);
    let mut parent_pid: Option<u32> = None;
    let mut standalone_demo = false;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--assets-dir" if i + 1 < args.len() => {
                assets_dir = Some(PathBuf::from(&args[i + 1]));
                i += 1;
            }
            "--state-file" if i + 1 < args.len() => {
                state_file = Some(PathBuf::from(&args[i + 1]));
                i += 1;
            }
            "--parent-pid" if i + 1 < args.len() => {
                parent_pid = args[i + 1].parse::<u32>().ok();
                i += 1;
            }
            "--demo" => standalone_demo = true,
            _ => {}
        }
        i += 1;
    }

    if state_file.is_none() {
        if let Some(plugin_data) = std::env::var_os("PLUGIN_DATA") {
            state_file = Some(PathBuf::from(plugin_data).join("state.json"));
        }
    }

    let resolved_assets = assets_dir.unwrap_or_else(discover_assets_dir);
    CliArgs {
        assets_dir: resolved_assets,
        state_file,
        parent_pid,
        standalone_demo,
    }
}

fn discover_assets_dir() -> PathBuf {
    if let Some(root) = std::env::var_os("PLUGIN_ROOT") {
        let p = PathBuf::from(root).join("assets").join("pet-hd");
        if p.exists() {
            return p;
        }
    }
    if let Ok(exe) = std::env::current_exe() {
        for ancestor in exe.ancestors() {
            let candidate = ancestor.join("assets").join("pet-hd");
            if candidate.exists() {
                return candidate;
            }
        }
    }
    PathBuf::from("assets").join("pet-hd")
}

fn mime_for(path: &Path) -> &'static str {
    match path.extension().and_then(|s| s.to_str()).unwrap_or("") {
        "webp" => "image/webp",
        "png" => "image/png",
        "svg" => "image/svg+xml",
        "json" => "application/json",
        _ => "application/octet-stream",
    }
}

fn emit_state(app: &tauri::AppHandle, ctrl: &SharedControl) {
    let payload = PetStatePayload {
        mode: ctrl.mode.clone(),
        theme: ctrl.theme.clone(),
        scale: ctrl.scale,
        manual: !ctrl.auto_follow_hooks,
    };
    let _ = app.emit("pet://state", payload);
}

#[tauri::command]
fn ui_log(msg: String) {
    eprintln!("[starlight-pet:ui] {msg}");
}

fn main() {
    let cli = parse_args();
    let assets_root = cli.assets_dir.clone();
    let state_file = cli.state_file.clone();
    let parent_pid = cli.parent_pid;
    let standalone_demo = cli.standalone_demo;
    let control = Arc::new(Mutex::new(SharedControl::default()));

    eprintln!(
        "[starlight-pet] booting v2.0.0 assets={} state={:?} parent_pid={:?}",
        assets_root.display(),
        state_file,
        parent_pid
    );

    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![ui_log])
        .register_uri_scheme_protocol("petassets", move |_ctx, request| {
            if request.method() == Method::OPTIONS {
                return Response::builder()
                    .status(StatusCode::NO_CONTENT)
                    .header("Access-Control-Allow-Origin", "*")
                    .header("Access-Control-Allow-Methods", "GET, OPTIONS")
                    .header("Access-Control-Allow-Headers", "*")
                    .body(Vec::new())
                    .unwrap();
            }
            let raw_path = request.uri().path().trim_start_matches('/');
            // Prevent path traversal; only allow single-segment filenames inside assets/pet-hd
            let safe_name = Path::new(raw_path).file_name();
            if let Some(name) = safe_name {
                let target = assets_root.join(name);
                if let Ok(bytes) = fs::read(&target) {
                    eprintln!(
                        "[starlight-pet] petassets 200 {} ({} B)",
                        name.to_string_lossy(),
                        bytes.len()
                    );
                    return Response::builder()
                        .status(StatusCode::OK)
                        .header("Content-Type", mime_for(&target))
                        .header("Access-Control-Allow-Origin", "*")
                        .header("Cache-Control", "public, max-age=3600")
                        .body(bytes)
                        .unwrap();
                }
            }
            eprintln!("[starlight-pet] petassets 404 {}", raw_path);
            Response::builder()
                .status(StatusCode::NOT_FOUND)
                .header("Access-Control-Allow-Origin", "*")
                .body(b"Not Found".to_vec())
                .unwrap()
        })
        .setup(move |app| {
            let handle = app.handle().clone();
            let window = app.get_webview_window("pet").expect("missing pet window");

            // 100% click-through & non-activating overlay
            let _ = window.set_ignore_cursor_events(true);
            #[cfg(windows)]
            if let Ok(hwnd) = window.hwnd() {
                tracker::platform::apply_overlay_ex_style(hwnd.0 as isize);
            }

            // Build system tray menu
            let m_auto = MenuItem::with_id(app, "mode_auto", "Auto (Follow AI Hooks)", true, None::<&str>)?;
            let m_patrol = MenuItem::with_id(app, "mode_patrol", "Patrol (6-Scene Loop)", true, None::<&str>)?;
            let m_work = MenuItem::with_id(app, "mode_working", "Working (Laptop Typing)", true, None::<&str>)?;
            let m_rest = MenuItem::with_id(app, "mode_rest", "Rest (Stretch & Nap)", true, None::<&str>)?;
            let sep1 = PredefinedMenuItem::separator(app)?;
            let m_dark = MenuItem::with_id(app, "theme_dark", "Glow: Dark Indigo", true, None::<&str>)?;
            let m_light = MenuItem::with_id(app, "theme_light", "Glow: Light Lavender", true, None::<&str>)?;
            let sep2 = PredefinedMenuItem::separator(app)?;
            let m_s80 = MenuItem::with_id(app, "scale_80", "Size: 80%", true, None::<&str>)?;
            let m_s100 = MenuItem::with_id(app, "scale_100", "Size: 100%", true, None::<&str>)?;
            let m_s125 = MenuItem::with_id(app, "scale_125", "Size: 125%", true, None::<&str>)?;
            let m_up = MenuItem::with_id(app, "nudge_up", "Nudge Up (-12px)", true, None::<&str>)?;
            let m_down = MenuItem::with_id(app, "nudge_down", "Nudge Down (+12px)", true, None::<&str>)?;
            let m_left = MenuItem::with_id(app, "nudge_left", "Nudge Left (-24px)", true, None::<&str>)?;
            let m_right = MenuItem::with_id(app, "nudge_right", "Nudge Right (+24px)", true, None::<&str>)?;
            let m_reset = MenuItem::with_id(app, "nudge_reset", "Reset Position", true, None::<&str>)?;
            let sep3 = PredefinedMenuItem::separator(app)?;
            let m_toggle = MenuItem::with_id(app, "toggle_vis", "Show / Hide Pet", true, None::<&str>)?;
            let m_quit = MenuItem::with_id(app, "quit", "Quit Gemini Starlight Pet", true, None::<&str>)?;

            let menu = Menu::with_items(
                app,
                &[
                    &m_auto, &m_patrol, &m_work, &m_rest, &sep1,
                    &m_dark, &m_light, &sep2,
                    &m_s80, &m_s100, &m_s125, &m_up, &m_down, &m_left, &m_right, &m_reset, &sep3,
                    &m_toggle, &m_quit,
                ],
            )?;

            let tray_ctrl = control.clone();
            let tray_win = window.clone();
            let mut tray_builder = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip("Gemini Starlight · HD Companion");
            if let Some(icon) = app.default_window_icon().cloned() {
                tray_builder = tray_builder.icon(icon);
            }
            tray_builder
                .on_menu_event(move |app, event| {
                    let id = event.id.as_ref();
                    if id == "quit" {
                        app.exit(0);
                        return;
                    }
                    let mut c = tray_ctrl.lock().unwrap();
                    match id {
                        "mode_auto" => {
                            c.auto_follow_hooks = true;
                            c.mode = "patrol".into();
                        }
                        "mode_patrol" => {
                            c.auto_follow_hooks = false;
                            c.mode = "patrol".into();
                        }
                        "mode_working" => {
                            c.auto_follow_hooks = false;
                            c.mode = "working".into();
                        }
                        "mode_rest" => {
                            c.auto_follow_hooks = false;
                            c.mode = "rest".into();
                        }
                        "theme_dark" => c.theme = "dark".into(),
                        "theme_light" => c.theme = "light".into(),
                        "scale_80" => c.scale = 0.80,
                        "scale_100" => c.scale = 1.00,
                        "scale_125" => c.scale = 1.25,
                        "nudge_up" => c.nudge_y -= 12,
                        "nudge_down" => c.nudge_y += 12,
                        "nudge_left" => c.nudge_x -= 24,
                        "nudge_right" => c.nudge_x += 24,
                        "nudge_reset" => {
                            c.nudge_x = 0;
                            c.nudge_y = 0;
                        }
                        "toggle_vis" => {
                            c.visible = !c.visible;
                            if !c.visible {
                                let _ = tray_win.hide();
                            }
                        }
                        _ => {}
                    }
                    emit_state(app, &c);
                })
                .build(app)?;

            // Sidecar clean shutdown when parent launcher process exits
            if let Some(ppid) = parent_pid {
                let exit_handle = handle.clone();
                std::thread::spawn(move || {
                    tracker::platform::wait_for_parent_exit(ppid);
                    eprintln!("[starlight-pet] parent pid {ppid} exited; shutting down cleanly");
                    exit_handle.exit(0);
                });
            }

            // Main tracker + proximity fade + Hook state.json watcher loop
            let bg_ctrl = control.clone();
            let bg_win = window.clone();
            let bg_handle = handle.clone();
            std::thread::spawn(move || {
                let mut tracker = tracker::platform::Tracker::new();
                let mut last_rect: Option<(i32, i32, u32, u32)> = None;
                let mut is_shown = false;
                let mut last_state_mtime: Option<SystemTime> = None;
                let mut last_hook_event = Instant::now();
                let mut last_hook_mode = String::from("patrol");

                // Give the webview a brief moment to boot before first state emit
                std::thread::sleep(Duration::from_millis(350));
                {
                    let c = bg_ctrl.lock().unwrap();
                    emit_state(&bg_handle, &c);
                }

                loop {
                    std::thread::sleep(Duration::from_millis(75));

                    let (want_visible, auto_hooks, scale, nudge_x, nudge_y) = {
                        let c = bg_ctrl.lock().unwrap();
                        (c.visible, c.auto_follow_hooks, c.scale, c.nudge_x, c.nudge_y)
                    };

                    // 1. Poll Hook state.json if auto-following
                    if auto_hooks {
                        if let Some(ref sf) = state_file {
                            if let Ok(meta) = fs::metadata(sf) {
                                if let Ok(mtime) = meta.modified() {
                                    if last_state_mtime != Some(mtime) {
                                        last_state_mtime = Some(mtime);
                                        if let Ok(raw) = fs::read_to_string(sf) {
                                            if let Ok(parsed) = serde_json::from_str::<HookStateFile>(&raw) {
                                                if let Some(st) = parsed.state {
                                                    last_hook_event = Instant::now();
                                                    if st != last_hook_mode {
                                                        last_hook_mode = st.clone();
                                                        let mut c = bg_ctrl.lock().unwrap();
                                                        c.mode = st;
                                                        emit_state(&bg_handle, &c);
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        // Return gracefully to patrol after prolonged idle in non-patrol mode
                        if last_hook_mode == "working" && last_hook_event.elapsed() > Duration::from_secs(45) {
                            last_hook_mode = "patrol".into();
                            let mut c = bg_ctrl.lock().unwrap();
                            c.mode = "patrol".into();
                            emit_state(&bg_handle, &c);
                        }
                    }

                    // 2. Track Antigravity window / composer rim
                    let anchor = if standalone_demo {
                        Some(tracker::AnchorRect {
                            hwnd: 0,
                            x: 320,
                            rim_y: 720,
                            width: 760,
                            focused: true,
                        })
                    } else {
                        tracker.find_anchor()
                    };

                    if !want_visible || anchor.is_none() {
                        if is_shown {
                            let _ = bg_win.hide();
                            is_shown = false;
                        }
                        continue;
                    }

                    let anchor = anchor.unwrap();
                    let dpi = bg_win.scale_factor().unwrap_or(1.0);
                    let h_px = ((STAGE_HEIGHT_LOGICAL * scale.max(0.6) * dpi).round() as i32).max(120);
                    let w_px = anchor.width.clamp(320, (960.0 * dpi) as i32);
                    let x_px = anchor.x + nudge_x;
                    // Anchor shoes flush onto the composer top rim (+4px micro overlap)
                    let y_px = anchor.rim_y - h_px + nudge_y + (4.0 * dpi) as i32;

                    // Hide automatically whenever another visible window covers the pet above Antigravity
                    if !standalone_demo
                        && tracker::platform::is_occluded_above(
                            anchor.hwnd,
                            x_px,
                            y_px,
                            x_px + w_px,
                            y_px + h_px,
                        )
                    {
                        if is_shown {
                            let _ = bg_win.hide();
                            is_shown = false;
                        }
                        continue;
                    }

                    let target_rect = (x_px, y_px, w_px as u32, h_px as u32);
                    if last_rect != Some(target_rect) {
                        let _ = bg_win.set_size(PhysicalSize::new(target_rect.2, target_rect.3));
                        let _ = bg_win.set_position(PhysicalPosition::new(target_rect.0, target_rect.1));
                        last_rect = Some(target_rect);
                    }

                    if !is_shown {
                        let _ = bg_win.show();
                        #[cfg(windows)]
                        if let Ok(hwnd) = bg_win.hwnd() {
                            tracker::platform::ensure_topmost(hwnd.0 as isize);
                        }
                        eprintln!(
                            "[starlight-pet] shown at x={} y={} w={} h={} (dpi={:.2})",
                            x_px, y_px, w_px, h_px, dpi
                        );
                        is_shown = true;
                    }
                }
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Gemini Starlight HD Companion");
}
