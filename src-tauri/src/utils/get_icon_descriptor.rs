use std::{path::Path, time::UNIX_EPOCH};

use serde::Serialize;
use specta::Type;

#[derive(Serialize, Type)]
pub struct IconDescriptor {
    dummy_path: String,
    icon_cache_key: Option<String>,
    use_file_attrs: bool,
}

pub fn is_custom_icon_ext(ext: &str) -> bool {
    matches!(ext, "exe" | "lnk" | "ico" | "cur" | "scr")
}

pub fn get_icon_descriptor(path: &Path, is_dir: bool) -> IconDescriptor {
    if is_dir {
        return IconDescriptor {
            dummy_path: "dummy_dir".to_string(),
            icon_cache_key: None,
            use_file_attrs: true,
        };
    }

    let ext = path
        .extension()
        .and_then(|s| s.to_str())
        .map(|s| s.to_ascii_lowercase());

    match ext {
        Some(ext) if is_custom_icon_ext(&ext) => {
            let full_path = path.to_string_lossy().to_string();
            let modified_time = path
                .metadata()
                .ok()
                .and_then(|m| m.modified().ok())
                .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
                .map(|ms| ms.as_millis())
                .unwrap_or(0);

            let icon_cache_key = Some(format!("custom:{full_path}.{modified_time}"));

            IconDescriptor {
                dummy_path: full_path,
                icon_cache_key,
                use_file_attrs: false,
            }
        }

        Some(ext) => IconDescriptor {
            dummy_path: format!("dummy.{ext}"),
            icon_cache_key: Some(format!("file:{ext}")),
            use_file_attrs: true,
        },
        None => IconDescriptor {
            dummy_path: "dummy".to_string(),
            icon_cache_key: None,
            use_file_attrs: true,
        },
    }
}
