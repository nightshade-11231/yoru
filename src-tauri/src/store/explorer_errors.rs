use serde::Serialize;
use specta::Type;
use std::path::Path;
use thiserror::Error;

#[derive(Debug, Error, Serialize, Type)]
#[serde(tag = "kind", content = "payload", rename_all = "camelCase")]
pub enum ExplorerError {
    #[error("Could not find home or special directory: {0}")]
    MissingSpecialDir(String),
    #[error("Could not find folder or directory: {0}")]
    NotFound(String),
    #[error("The specified path isn't a directory: {0}")]
    NotADir(String),
    #[error("Permission denied trying to access {path}, {reason}")]
    PermissionDenied { path: String, reason: String },
    #[error("I/O error on '{path}', {reason}")]
    Io { path: String, reason: String },
}

impl ExplorerError {
    pub fn from_io(path: &Path, err: std::io::Error) -> Self {
        let path_str = path.to_string_lossy().into_owned();
        let reason = err.to_string();

        match err.kind() {
            std::io::ErrorKind::NotFound => Self::NotFound(path_str),
            std::io::ErrorKind::NotADirectory => Self::NotADir(path_str),
            std::io::ErrorKind::PermissionDenied => Self::PermissionDenied {
                path: path_str,
                reason,
            },
            _ => Self::Io {
                path: path_str,
                reason,
            },
        }
    }
}
