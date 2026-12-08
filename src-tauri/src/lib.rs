#[cfg(debug_assertions)]
use specta_typescript::Typescript;
use tauri::{Manager, State};
use tauri_specta::{Builder, collect_commands};
use windows::Win32::UI::WindowsAndMessaging::{ASFW_ANY, AllowSetForegroundWindow};

use crate::store::explorer_errors::ExplorerError;
use crate::utils::navigation_service::NavigationService;
use crate::utils::open::ExplorerOpener;
use crate::utils::{
    cache_service::IconCacheEntries,
    get_file_icon::get_file_icon,
    get_sidebar_folders::{SidebarFolder, get_sidebar_folders},
    list_entries::{DirectoryListing, list_entries},
};
use std::path::PathBuf;

mod store;
mod utils;

#[tauri::command]
#[specta::specta]
async fn list_dir(path: Option<String>) -> Result<DirectoryListing, ExplorerError> {
    let target: PathBuf = match path {
        Some(p) if !p.trim().is_empty() => PathBuf::from(p),
        _ => {
            dirs::home_dir().ok_or_else(|| ExplorerError::MissingSpecialDir("Home".to_string()))?
        }
    };
    let target_for_err = target.clone();

    tauri::async_runtime::spawn_blocking(move || list_entries(&target))
        .await
        .map_err(|err| ExplorerError::Io {
            path: target_for_err.to_string_lossy().into_owned(),
            reason: format!("blocking task failed: {err}"),
        })?
}

#[tauri::command]
#[specta::specta]
fn list_sidebar_folders() -> Vec<SidebarFolder> {
    get_sidebar_folders()
}

#[tauri::command]
#[specta::specta]
async fn get_file_icon_url(
    path: String,
    icon_cache_key: String,
    cache: State<'_, IconCacheEntries>,
    is_dir: bool,
    use_file_attrs: bool,
) -> Result<Option<String>, String> {
    if let Some(cached) = cache.get(&icon_cache_key)? {
        return Ok(Some(cached));
    }

    let extracted_icon =
        tauri::async_runtime::spawn_blocking(move || get_file_icon(use_file_attrs, is_dir, path))
            .await
            .map_err(|e| format!("Icon extraction async task error: {e}"))??;

    if let Some(ref url) = extracted_icon {
        cache.put(icon_cache_key, url.clone())?;
    }

    Ok(extracted_icon)
}

#[tauri::command]
#[specta::specta]
async fn execute_with_shell(path: String, shell: State<'_, ExplorerOpener>) -> Result<(), String> {
    unsafe {
        let _ = AllowSetForegroundWindow(ASFW_ANY);
    }

    let path_buf = PathBuf::from(path);

    shell.open(path_buf).await
}

#[tauri::command]
#[specta::specta]
fn get_user_info() -> (String, String) {
    let username = whoami::username().unwrap_or_else(|_| "yoru".to_string());
    let hostname = whoami::hostname().unwrap_or_else(|_| env!("CARGO_PKG_VERSION").to_string());

    (username, hostname)
}

#[tauri::command]
#[specta::specta]
fn navigate(
    forward: bool,
    path: Option<String>,
    history: State<'_, NavigationService>,
) -> Result<Option<String>, String> {
    if forward {
        history
            .forward(path)
            .map_err(|error| format!("Error occured while moving forward in history: {error}"))?;

        Ok(None)
    } else {
        history.backward()
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = Builder::<tauri::Wry>::new()
        .commands(collect_commands![
            list_dir,
            list_sidebar_folders,
            get_file_icon_url,
            execute_with_shell,
            get_user_info,
            navigate
        ])
        .error_handling(tauri_specta::ErrorHandlingMode::Result);

    #[cfg(debug_assertions)]
    builder
        .export(Typescript::default(), "../src/types/tauri.ts")
        .expect("Failed to export TS bindings");

    tauri::Builder::default()
        .setup(|app| {
            app.manage(IconCacheEntries::new(1024));
            app.manage(ExplorerOpener::new());
            app.manage(NavigationService::new());
            Ok(())
        })
        .invoke_handler(builder.invoke_handler())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
