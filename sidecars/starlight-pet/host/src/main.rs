#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod tracker;

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant, SystemTime};
use tauri::http::{Method, Response, StatusCode};
use tauri::{Emitter, Manager, PhysicalPosition, PhysicalSize};

const STAGE_HEIGHT_LOGICAL: f64 = 210.0;

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct UserConfigFile {
    #[serde(default = "default_edition")]
    edition: String,
    #[serde(default = "default_true")]
    visible: bool,
    #[serde(default = "default_true")]
    auto_follow_hooks: bool,
    #[serde(default = "default_mode")]
    mode: String,
    #[serde(default = "default_theme")]
    theme: String,
    #[serde(default = "default_scale")]
    scale: f64,
    #[serde(default)]
    nudge_x: i32,
    #[serde(default)]
    nudge_y: i32,
}

fn default_edition() -> String { "hd".into() }
fn default_true() -> bool { true }
fn default_mode() -> String { "patrol".into() }
fn default_theme() -> String { "dark".into() }
fn default_scale() -> f64 { 1.0 }

impl Default for UserConfigFile {
    fn default() -> Self {
        Self {
            edition: default_edition(),
            visible: true,
            auto_follow_hooks: true,
            mode: default_mode(),
            theme: default_theme(),
            scale: 1.0,
            nudge_x: 0,
            nudge_y: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, PartialEq)]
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
    config_file: Option<PathBuf>,
    parent_pid: Option<u32>,
    standalone_demo: bool,
}

fn parse_args() -> CliArgs {
    let args: Vec<String> = std::env::args().collect();
    let mut assets_dir: Option<PathBuf> = std::env::var_os("STARLIGHT_ASSETS_DIR").map(PathBuf::from);
    let mut state_file: Option<PathBuf> = std::env::var_os("STARLIGHT_STATE_FILE").map(PathBuf::from);
    let mut config_file: Option<PathBuf> = std::env::var_os("STARLIGHT_CONFIG_FILE").map(PathBuf::from);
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
            "--config-file" if i + 1 < args.len() => {
                config_file = Some(PathBuf::from(&args[i + 1]));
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

    if let Some(plugin_data) = std::env::var_os("PLUGIN_DATA") {
        let base = PathBuf::from(plugin_data);
        if state_file.is_none() {
            state_file = Some(base.join("state.json"));
        }
        if config_file.is_none() {
            config_file = Some(base.join("config.json"));
        }
    }

    let resolved_assets = assets_dir.unwrap_or_else(discover_assets_dir);
    CliArgs {
        assets_dir: resolved_assets,
        state_file,
        config_file,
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

fn read_config(path: &Option<PathBuf>) -> UserConfigFile {
    if let Some(ref p) = path {
        if let Ok(raw) = fs::read_to_string(p) {
            if let Ok(cfg) = serde_json::from_str::<UserConfigFile>(&raw) {
                return cfg;
            }
        }
    }
    UserConfigFile::default()
}

#[tauri::command]
fn ui_log(msg: String) {
    eprintln!("[starlight-pet:ui] {msg}");
}

fn main() {
    let cli = parse_args();
    let assets_root = cli.assets_dir.clone();
    let state_file = cli.state_file.clone();
    let config_file = cli.config_file.clone();
    let parent_pid = cli.parent_pid;
    let standalone_demo = cli.standalone_demo;

    eprintln!(
        "[starlight-pet] booting v2.0.1 (trayless) assets={} config={:?} state={:?} parent_pid={:?}",
        assets_root.display(),
        config_file,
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

            // 100% click-through & non-activating overlay (zero system tray icon)
            let _ = window.set_ignore_cursor_events(true);
            #[cfg(windows)]
            if let Ok(hwnd) = window.hwnd() {
                tracker::platform::apply_overlay_ex_style(hwnd.0 as isize);
            }

            // Clean shutdown when parent sidecar launcher exits
            if let Some(ppid) = parent_pid {
                let exit_handle = handle.clone();
                std::thread::spawn(move || {
                    tracker::platform::wait_for_parent_exit(ppid);
                    eprintln!("[starlight-pet] parent pid {ppid} exited; shutting down cleanly");
                    exit_handle.exit(0);
                });
            }

            // Main tracker + occlusion + live config.json + Hook state.json loop
            let bg_win = window.clone();
            let bg_handle = handle.clone();
            std::thread::spawn(move || {
                let mut tracker = tracker::platform::Tracker::new();
                let mut cfg = read_config(&config_file);
                let mut last_cfg_mtime: Option<SystemTime> = config_file
                    .as_ref()
                    .and_then(|p| fs::metadata(p).ok()?.modified().ok());
                let mut last_state_mtime: Option<SystemTime> = None;
                let mut last_hook_event = Instant::now();
                let mut hook_mode = String::from("patrol");
                let mut last_emitted: Option<PetStatePayload> = None;
                let mut last_rect: Option<(i32, i32, u32, u32)> = None;
                let mut is_shown = false;

                // Wait briefly for WebView2 JS listener before initial state emit
                std::thread::sleep(Duration::from_millis(350));

                loop {
                    // 1. Hot-reload plugin UI settings from config.json
                    if let Some(ref cf) = config_file {
                        if let Ok(meta) = fs::metadata(cf) {
                            if let Ok(mtime) = meta.modified() {
                                if last_cfg_mtime != Some(mtime) {
                                    last_cfg_mtime = Some(mtime);
                                    cfg = read_config(&config_file);
                                }
                            }
                        }
                    }

                    // 2. Poll Hook state.json when auto-following AI Hooks
                    if cfg.auto_follow_hooks {
                        if let Some(ref sf) = state_file {
                            if let Ok(meta) = fs::metadata(sf) {
                                if let Ok(mtime) = meta.modified() {
                                    if last_state_mtime != Some(mtime) {
                                        last_state_mtime = Some(mtime);
                                        if let Ok(raw) = fs::read_to_string(sf) {
                                            if let Ok(parsed) = serde_json::from_str::<HookStateFile>(&raw) {
                                                if let Some(st) = parsed.state {
                                                    last_hook_event = Instant::now();
                                                    hook_mode = st;
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        if hook_mode == "working" && last_hook_event.elapsed() > Duration::from_secs(45) {
                            hook_mode = "patrol".into();
                        }
                    }

                    let active_mode = if cfg.auto_follow_hooks {
                        hook_mode.clone()
                    } else {
                        cfg.mode.clone()
                    };

                    let payload = PetStatePayload {
                        mode: active_mode,
                        theme: cfg.theme.clone(),
                        scale: cfg.scale.clamp(0.65, 1.5),
                        manual: !cfg.auto_follow_hooks,
                    };
                    if last_emitted.as_ref() != Some(&payload) {
                        let _ = bg_handle.emit("pet://state", &payload);
                        last_emitted = Some(payload);
                    }

                    // 3. Edition & visibility gate: hide overlay cleanly in Pure-Static Lite mode
                    let want_visible = cfg.visible && cfg.edition != "lite";
                    let anchor = if !want_visible {
                        None
                    } else if standalone_demo {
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

                    if anchor.is_none() {
                        if is_shown {
                            let _ = bg_win.hide();
                            is_shown = false;
                        }
                        std::thread::sleep(Duration::from_millis(75));
                        continue;
                    }

                    let anchor = anchor.unwrap();
                    let dpi = bg_win.scale_factor().unwrap_or(1.0);
                    let h_px = ((STAGE_HEIGHT_LOGICAL * cfg.scale.clamp(0.65, 1.5) * dpi).round() as i32).max(120);
                    let w_px = anchor.width.clamp(320, (960.0 * dpi) as i32);
                    let x_px = anchor.x + cfg.nudge_x;
                    let y_px = anchor.rim_y - h_px + cfg.nudge_y + (4.0 * dpi) as i32;

                    // 4. Auto-hide whenever another visible window covers the pet above Antigravity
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
                        std::thread::sleep(Duration::from_millis(75));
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

                    std::thread::sleep(Duration::from_millis(75));
                }
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Gemini Starlight HD Companion");
}
