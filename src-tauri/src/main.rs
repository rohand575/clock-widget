// Clock Widget - Tauri Backend
//
// This is a minimal backend that:
// 1. Creates a transparent, frameless, always-on-top window
// 2. Registers the global shortcut plugin
// 3. Enables autostart on system boot
// 4. Handles window lifecycle events

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;
use tauri_plugin_autostart::MacosLauncher;

fn main() {
    tauri::Builder::default()
        // Register the global shortcut plugin
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        // Register the autostart plugin
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            Some(vec!["--autostarted"]),
        ))
        // Setup hook for window customization
        .setup(|app| {
            // Enable autostart by default
            use tauri_plugin_autostart::ManagerExt;
            let autostart_manager = app.autolaunch();
            let _ = autostart_manager.enable();

            if autostart_manager.is_enabled().unwrap_or(false) {
                println!("Autostart enabled - Clock Widget will start with Windows");
            }
            // Get the main window
            if let Some(window) = app.get_webview_window("main") {
                // Position window on primary monitor
                if let Some(primary_monitor) = window.primary_monitor().ok().flatten() {
                    let monitor_position = primary_monitor.position();
                    let monitor_size = primary_monitor.size();

                    // Position window at top-left of primary monitor with some padding
                    let x = monitor_position.x + 100;
                    let y = monitor_position.y + 100;

                    // Ensure window stays within primary monitor bounds
                    if let Ok(window_size) = window.outer_size() {
                        let max_x = monitor_position.x + monitor_size.width as i32 - window_size.width as i32;
                        let max_y = monitor_position.y + monitor_size.height as i32 - window_size.height as i32;

                        let final_x = x.min(max_x);
                        let final_y = y.min(max_y);

                        let _ = window.set_position(tauri::Position::Physical(tauri::PhysicalPosition {
                            x: final_x,
                            y: final_y,
                        }));
                    }

                    println!("Clock Widget positioned on primary monitor at ({}, {})", x, y);
                } else {
                    println!("Could not detect primary monitor, using default position");
                }

                // macOS-specific: Make window appear on all desktops/spaces
                #[cfg(target_os = "macos")]
                {
                    use tauri::TitleBarStyle;
                    let _ = window.set_title_bar_style(TitleBarStyle::Transparent);
                }

                println!("Clock Widget window initialized");
            }

            Ok(())
        })
        // Run the application
        .run(tauri::generate_context!())
        .expect("Error while running Clock Widget");
}
