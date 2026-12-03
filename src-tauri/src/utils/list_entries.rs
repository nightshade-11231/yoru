use std::{
    fs::{self, Metadata},
    path::Path,
    time::SystemTime,
};

use chrono::{DateTime, Local};
use serde::Serialize;
use serde_with::{DisplayFromStr, serde_as};
use specta::Type;
use thiserror::Error;

use crate::utils::get_icon_descriptor::{self, IconDescriptor, get_icon_descriptor};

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
    fn from_io(path: &Path, err: std::io::Error) -> Self {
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

#[serde_as]
#[derive(Serialize, Type)]
pub struct FileEntry {
    pub name: String,
    pub path: String,
    #[serde_as(as = "DisplayFromStr")]
    #[specta(type = String)]
    pub size_bytes: u64,
    pub is_dir: bool,
    pub is_symlink: bool,
    pub is_hidden: bool,
    pub is_system: bool,
    #[specta(type = Option<String>)]
    pub final_symlink_path: Option<String>,
    pub icon_descriptor: IconDescriptor,
}

#[derive(Serialize, Type)]
pub struct DirectoryListing {
    pub entries: Vec<FileEntry>,
    pub entry_errors: Vec<ExplorerError>,
}

pub fn list_entries(path: &Path) -> Result<DirectoryListing, ExplorerError> {
    let path_metadata = fs::metadata(path).map_err(|err| ExplorerError::from_io(path, err))?;

    if !path_metadata.is_dir() {
        return Err(ExplorerError::NotADir(path.to_string_lossy().to_string()));
    }

    let mut dir_entries: Vec<FileEntry> = Vec::new();
    let mut dir_err_entries: Vec<ExplorerError> = Vec::new();
    let read_path = fs::read_dir(path).map_err(|err| ExplorerError::from_io(path, err))?;

    for item in read_path {
        let entry = item.map_err(|err| ExplorerError::from_io(path, err))?;

        let entry_path = entry.path();

        let name = entry.file_name().to_string_lossy().to_string();
        let path = entry.path().to_string_lossy().to_string();

        let link_metadata = fs::symlink_metadata(&entry_path);

        if let Err(link_err) = &link_metadata {
            let err_to_report = std::io::Error::new(link_err.kind(), link_err.to_string());

            dir_err_entries.push(ExplorerError::from_io(&entry_path, err_to_report));
        }

        let link_metadata_opt = fs::symlink_metadata(&entry_path).ok();

        let is_symlink = match &link_metadata_opt {
            Some(meta) => meta.is_symlink(),
            None => false,
        };

        let final_symlink_path: Option<String> = if is_symlink {
            Some(
                fs::canonicalize(&entry_path)
                    .map_err(|err| ExplorerError::from_io(&entry.path(), err))?
                    .to_string_lossy()
                    .to_string(),
            )
        } else {
            None
        };

        let target_metadata: Option<Metadata> = if is_symlink {
            match fs::metadata(&entry_path) {
                Ok(meta) => Some(meta),
                Err(e) => {
                    dir_err_entries.push(ExplorerError::from_io(&entry_path, e));
                    None
                }
            }
        } else {
            None
        };

        let is_dir = match &target_metadata {
            Some(meta) => meta.is_dir(),
            None => match &link_metadata_opt {
                Some(meta) => meta.is_dir(),
                None => false,
            },
        };

        let (is_hidden, is_system) = match &target_metadata {
            Some(meta) => windows_attrs(meta),
            None => match &link_metadata_opt {
                Some(meta) => windows_attrs(meta),
                None => (false, false),
            },
        };

        let size_bytes = if is_dir {
            0
        } else if let Some(meta) = &target_metadata {
            meta.len()
        } else if let Some(meta) = &link_metadata_opt {
            meta.len()
        } else {
            0
        };

        let icon_descriptor = get_icon_descriptor(&entry_path, is_dir);

        dir_entries.push(FileEntry {
            name,
            path,
            size_bytes,
            is_dir,
            is_symlink,
            is_hidden,
            is_system,
            final_symlink_path,
            icon_descriptor,
        });
    }

    Ok(DirectoryListing {
        entries: dir_entries,
        entry_errors: dir_err_entries,
    })
}

#[cfg(windows)]
fn windows_attrs(meta: &fs::Metadata) -> (bool, bool) {
    use std::os::windows::fs::MetadataExt;
    const FILE_ATTR_HIDDEN: u32 = 0x2;
    const FILE_ATTR_SYSTEM: u32 = 0x4;
    let attrs = meta.file_attributes();
    (
        (attrs & FILE_ATTR_HIDDEN) != 0,
        (attrs & FILE_ATTR_SYSTEM) != 0,
    )
}

#[cfg(not(windows))]
fn windows_attrs(meta: &fs::Metadata) -> (bool, bool) {
    (false, false)
}
