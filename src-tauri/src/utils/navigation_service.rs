use std::sync::Mutex;

pub struct NavigationService {
    history: Mutex<Vec<String>>,
    index: usize,
}

impl NavigationService {
    pub fn new() -> Self {
        let history: Mutex<Vec<String>> = Mutex::new(Vec::new());

        Self { history, index: 0 }
    }

    pub fn forward(&self, path: Option<String>) -> Result<(), String> {
        if let Some(path_str) = path {
            let mut guard = self
                .history
                .lock()
                .map_err(|_| "History lock poisoned".to_string())?;

            guard.truncate(self.index + 1);
            guard.push(path_str);
        }

        Ok(())
    }

    pub fn backward(&self) -> Result<Option<String>, String> {
        let guard = self
            .history
            .lock()
            .map_err(|_| "History lock poisoned".to_string())?;

        if let Some(previous) = guard.get(self.index - 1) {
            return Ok(Some(previous.to_owned()));
        } else {
            Ok(None)
        }
    }
}
