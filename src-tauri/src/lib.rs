#[cfg(debug_assertions)]
use specta_typescript::Typescript;
use tauri_specta::{Builder, collect_commands};

use crate::utils::list_entries::{DirectoryListing, ExplorerError, list_entries};
use std::path::PathBuf;

mod utils;

#[tauri::command]
#[specta::specta]
fn list_dir(path: Option<String>) -> Result<DirectoryListing, ExplorerError> {
    let target: PathBuf = match path {
        Some(p) if !p.trim().is_empty() => PathBuf::from(p),
        _ => {
            dirs::home_dir().ok_or_else(|| ExplorerError::MissingSpecialDir("Home".to_string()))?
        }
    };

    list_entries(&target)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = Builder::<tauri::Wry>::new()
        .commands(collect_commands![list_dir])
        .error_handling(tauri_specta::ErrorHandlingMode::Result);

    #[cfg(debug_assertions)]
    builder
        .export(Typescript::default(), "../src/types/tauri.ts")
        .expect("Failed to export TS bindings");

    tauri::Builder::default()
        .invoke_handler(builder.invoke_handler())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
