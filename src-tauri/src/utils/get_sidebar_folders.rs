use std::path::PathBuf;

use serde::Serialize;
use specta::Type;

#[derive(Serialize, Type)]
pub struct SidebarFolder {
    pub id: &'static str,
    pub label: &'static str,
    pub path: String,
}

pub fn get_sidebar_folders() -> Vec<SidebarFolder> {
    let sidebar_candidates: Vec<(&'static str, &'static str, Option<PathBuf>)> = vec![
        ("home", "Home", dirs::home_dir()),
        ("desktop", "Desktop", dirs::desktop_dir()),
        ("documents", "Documents", dirs::document_dir()),
        ("downloads", "Downloads", dirs::download_dir()),
        ("pictures", "Pictures", dirs::picture_dir()),
        ("music", "Music", dirs::audio_dir()),
        ("videos", "Videos", dirs::video_dir()),
    ];

    sidebar_candidates
        .into_iter()
        .filter_map(|(id, label, path_opt)| {
            let path = path_opt?;
            if !path.exists() {
                return None;
            }
            Some(SidebarFolder {
                id,
                label,
                path: path.to_string_lossy().into_owned(),
            })
        })
        .collect()
}
