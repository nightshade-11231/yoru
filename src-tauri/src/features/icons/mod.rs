mod cache;
pub mod commands;
mod descriptor;
mod extraction;

pub use cache::IconCacheEntries;
pub use descriptor::{IconDescriptor, get_icon_descriptor};
pub use extraction::get_file_icon;
