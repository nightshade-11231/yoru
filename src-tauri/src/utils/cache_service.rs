use std::{iter::Map, num::NonZeroUsize, sync::Mutex};

use lru::LruCache;
use serde_json::Value;

pub struct IconCacheEntries {
    entries: Mutex<LruCache<String, String>>,
}

impl IconCacheEntries {
    pub fn new(cap: usize) -> Self {
        let non_zero = NonZeroUsize::new(cap.max(1)).unwrap();
        Self {
            entries: Mutex::new(LruCache::new(non_zero)),
        }
    }

    pub fn get(&self, key: &str) -> Result<Option<String>, String> {
        let mut guard = self
            .entries
            .lock()
            .map_err(|_| "Icon cache lock poisoned".to_string())?;

        Ok(guard.get(key).cloned())
    }

    pub fn put(&self, key: String, value: String) -> Result<(), String> {
        let mut guard = self
            .entries
            .lock()
            .map_err(|_| "Icon cache lock poisoned".to_string())?;

        guard.put(key, value);
        Ok(())
    }
}
