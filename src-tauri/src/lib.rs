#[cfg(debug_assertions)]
use specta_typescript::Typescript;
use tauri::Manager;
use tauri_specta::{Builder, collect_commands};

use crate::features::{
  explorer::{
    ExplorerOpener,
    commands::{execute_with_shell, list_dir, list_sidebar_folders},
  },
  icons::{IconCacheEntries, commands::get_file_icon_url},
  search::{SearchState, commands::search_command},
  system::commands::{boot, get_user_info},
};

mod features;
mod shared;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  let builder = Builder::<tauri::Wry>::new()
    .commands(collect_commands![
      list_dir,
      list_sidebar_folders,
      get_file_icon_url,
      execute_with_shell,
      get_user_info,
      boot,
      search_command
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
      app.manage(SearchState::new());
      Ok(())
    })
    .invoke_handler(builder.invoke_handler())
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
