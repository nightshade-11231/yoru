use std::{ffi::OsStr, io::Cursor, os::windows::ffi::OsStrExt, path::Path};

use base64::Engine;
use image::{ImageBuffer, Rgba};
use windows::{
    Win32::{
        Graphics::Gdi::{
            BI_RGB, BITMAP, BITMAPINFO, BITMAPINFOHEADER, CreateCompatibleDC, DIB_RGB_COLORS,
            DeleteDC, DeleteObject, GetDIBits, GetObjectW, HBITMAP, HDC,
        },
        Storage::FileSystem::{
            FILE_ATTRIBUTE_DIRECTORY, FILE_ATTRIBUTE_NORMAL, FILE_FLAGS_AND_ATTRIBUTES,
        },
        UI::{
            Shell::{
                SHFILEINFOW, SHGFI_ICON, SHGFI_LARGEICON, SHGFI_USEFILEATTRIBUTES, SHGetFileInfoW,
            },
            WindowsAndMessaging::{DestroyIcon, GetIconInfo, HICON, ICONINFO},
        },
    },
    core::PCWSTR,
};

struct IconGuard(HICON);
impl Drop for IconGuard {
    fn drop(&mut self) {
        unsafe {
            let _ = DestroyIcon(self.0);
        }
    }
}

struct BitmapGuard(HBITMAP);
impl Drop for BitmapGuard {
    fn drop(&mut self) {
        if !self.0.is_invalid() {
            unsafe {
                let _ = DeleteObject(self.0.into());
            }
        }
    }
}

struct DcGuard(HDC);
impl Drop for DcGuard {
    fn drop(&mut self) {
        if !self.0.is_invalid() {
            unsafe {
                let _ = DeleteDC(self.0);
            }
        }
    }
}

fn to_wide_null(path: &Path) -> Vec<u16> {
    OsStr::new(path)
        .encode_wide()
        .chain(std::iter::once(0))
        .collect()
}

pub fn get_file_icon(
    use_file_attrs: bool,
    is_dir: bool,
    path: String,
) -> Result<Option<String>, String> {
    let wide_path = to_wide_null(Path::new(&path));
    let mut shfi = SHFILEINFOW::default();

    let mut flags = SHGFI_ICON | SHGFI_LARGEICON;
    let attrs: FILE_FLAGS_AND_ATTRIBUTES = if use_file_attrs {
        flags |= SHGFI_USEFILEATTRIBUTES;
        if is_dir {
            FILE_ATTRIBUTE_DIRECTORY
        } else {
            FILE_ATTRIBUTE_NORMAL
        }
    } else {
        FILE_FLAGS_AND_ATTRIBUTES(0)
    };

    let shfi_result = unsafe {
        SHGetFileInfoW(
            PCWSTR(wide_path.as_ptr()),
            attrs,
            Some(&mut shfi),
            std::mem::size_of::<SHFILEINFOW>() as u32,
            flags,
        )
    };

    if shfi_result == 0 || shfi.hIcon.is_invalid() {
        return Ok(None);
    }

    let _icon_guard = IconGuard(shfi.hIcon);

    let mut icon_info = ICONINFO::default();
    unsafe {
        GetIconInfo(shfi.hIcon, &mut icon_info).map_err(|e| format!("GetIconInfo failed: {e}"))?;
    }

    let _color_guard = BitmapGuard(icon_info.hbmColor);
    let _mask_guard = BitmapGuard(icon_info.hbmMask);

    if icon_info.hbmColor.is_invalid() {
        return Ok(None);
    }

    let mut bitmap = BITMAP::default();
    let bytes_written = unsafe {
        GetObjectW(
            icon_info.hbmColor.into(),
            std::mem::size_of::<BITMAP>() as i32,
            Some(&mut bitmap as *mut _ as *mut _),
        )
    };
    if bytes_written == 0 || bitmap.bmWidth <= 0 || bitmap.bmHeight == 0 {
        return Ok(None);
    }

    let width = bitmap.bmWidth as u32;
    let height = bitmap.bmHeight.unsigned_abs();
    let pixel_count = (width * height) as usize;

    let hdc = unsafe { CreateCompatibleDC(None) };
    if hdc.is_invalid() {
        return Err("CreateCompatibleDC failed".to_string());
    }

    let _dc_guard = DcGuard(hdc);

    let mut bmi = BITMAPINFO {
        bmiHeader: BITMAPINFOHEADER {
            biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32,
            biWidth: width as i32,
            biHeight: -(height as i32),
            biPlanes: 1,
            biBitCount: 32,
            biCompression: BI_RGB.0,
            biSizeImage: 0,
            biXPelsPerMeter: 0,
            biYPelsPerMeter: 0,
            biClrUsed: 0,
            biClrImportant: 0,
        },
        bmiColors: [Default::default(); 1],
    };

    let mut bgra_buf: Vec<u8> = vec![0; pixel_count * 4];

    let scanlines = unsafe {
        GetDIBits(
            hdc,
            icon_info.hbmColor,
            0,
            height,
            Some(bgra_buf.as_mut_ptr().cast()),
            &mut bmi,
            DIB_RGB_COLORS,
        )
    };
    if scanlines == 0 {
        return Err("GetDIBits failed".to_string());
    }

    let mut rgba_buf = Vec::with_capacity(pixel_count * 4);
    let mut has_nonzero_alpha = false;

    for chunk in bgra_buf.chunks_exact(4) {
        let b = chunk[0];
        let g = chunk[1];
        let r = chunk[2];
        let a = chunk[3];
        if a != 0 {
            has_nonzero_alpha = true;
        }

        rgba_buf.extend_from_slice(&[r, g, b, a]);
    }

    if !has_nonzero_alpha {
        for px in rgba_buf.chunks_exact_mut(4) {
            px[3] = 255;
        }
    }

    let img: ImageBuffer<Rgba<u8>, Vec<u8>> = ImageBuffer::from_raw(width, height, rgba_buf)
        .ok_or_else(|| "Failed to construct RGBA image buffer".to_string())?;

    let mut png_bytes = Vec::new();
    img.write_to(&mut Cursor::new(&mut png_bytes), image::ImageFormat::Png)
        .map_err(|e| format!("PNG encoding failed: {e}"))?;

    let b64 = base64::engine::general_purpose::STANDARD.encode(png_bytes);

    Ok(Some(format!("data:image/png;base64,{b64}")))
}
