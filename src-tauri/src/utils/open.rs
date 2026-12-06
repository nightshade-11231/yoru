use std::{
    path::{Path, PathBuf},
    sync::mpsc::{self, Sender},
    thread,
};

use tokio::sync::oneshot;
use windows::{
    Win32::{
        Foundation::HWND,
        System::{
            Com::{
                CLSCTX_LOCAL_SERVER, COINIT_APARTMENTTHREADED, COINIT_DISABLE_OLE1DDE,
                CoCreateInstance, CoInitializeEx, CoUninitialize,
            },
            Variant::VARIANT,
        },
        UI::{
            Shell::{
                IShellDispatch2, IShellFolderViewDual, IShellWindows, SWC_DESKTOP,
                SWFO_NEEDDISPATCH, ShellWindows,
            },
            WindowsAndMessaging::SW_SHOWNORMAL,
        },
    },
    core::{BSTR, Interface},
};

type OpenRequest = (PathBuf, oneshot::Sender<Result<(), String>>);

pub struct ExplorerOpener {
    tauri_tx: Sender<OpenRequest>,
}

impl ExplorerOpener {
    pub fn new() -> Self {
        let (tauri_tx, thread_rx) = mpsc::channel::<OpenRequest>();

        thread::spawn(move || unsafe {
            let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED | COINIT_DISABLE_OLE1DDE);

            let mut cached_dispatch: Option<IShellDispatch2> = None;

            while let Ok((path, thread_tx)) = thread_rx.recv() {
                if cached_dispatch.is_none() {
                    cached_dispatch = connect_to_desktop_shell()
                        .map_err(|e| eprintln!("Connection to desktop shell failed: {e}"))
                        .ok();
                }

                let result = match &cached_dispatch {
                    Some(dispatch) => match execute_with_shell(dispatch, &path) {
                        Ok(()) => Ok(()),
                        Err(_) => {
                            cached_dispatch = connect_to_desktop_shell().ok();
                            match &cached_dispatch {
                                Some(fresh) => {
                                    execute_with_shell(fresh, &path).map_err(|e| e.to_string())
                                }
                                None => Err("Could not reconnect to desktop shell".to_string()),
                            }
                        }
                    },
                    None => Err("Desktop shell is unavailable".to_string()),
                };

                let _ = thread_tx.send(result);
            }

            CoUninitialize();
        });

        Self { tauri_tx }
    }

    pub async fn open(&self, path: PathBuf) -> Result<(), String> {
        let (thread_tx, tauri_rx) = oneshot::channel();

        self.tauri_tx
            .send((path, thread_tx))
            .map_err(|_| "Explorer thread stopped working".to_string())?;

        tauri_rx
            .await
            .map_err(|_| "Explorer worker dropped the reply".to_string())?
    }
}

fn connect_to_desktop_shell() -> windows::core::Result<IShellDispatch2> {
    let shell_windows: IShellWindows =
        unsafe { CoCreateInstance(&ShellWindows, None, CLSCTX_LOCAL_SERVER) }?;

    let mut hwnd = HWND::default();

    let desktop_disp = unsafe {
        shell_windows.FindWindowSW(
            &VARIANT::from(0i32),
            &VARIANT::default(),
            SWC_DESKTOP,
            &mut hwnd.0 as *mut _ as *mut i32,
            SWFO_NEEDDISPATCH,
        )
    }?;

    if let Ok(folder_view) = desktop_disp.cast::<IShellFolderViewDual>() {
        return unsafe { folder_view.Application() }?.cast();
    }

    use windows::Win32::UI::Shell::IWebBrowserApp;
    let browser_app: IWebBrowserApp = desktop_disp.cast()?;
    let doc_disp = unsafe { browser_app.Document() }?;
    let folder_view: IShellFolderViewDual = doc_disp.cast()?;

    (unsafe { folder_view.Application() })?.cast()
}

fn execute_with_shell(shell: &IShellDispatch2, path: &Path) -> windows::core::Result<()> {
    let clean = path.to_string_lossy().replace("/", "\\");
    let clean = clean.strip_prefix(r"\\?\").unwrap_or(&clean);

    unsafe {
        shell.ShellExecute(
            &BSTR::from(clean),
            &VARIANT::default(),
            &VARIANT::default(),
            &VARIANT::default(),
            &VARIANT::from(SW_SHOWNORMAL.0),
        )
    }
}
