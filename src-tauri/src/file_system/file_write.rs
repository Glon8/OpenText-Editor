use std::fs;
use std::io;
/* .txt .log .md .markdown .rs .js .mjs .cjs .jsx .ts .tsx .json .html .htm .css .py .sql .csv .tex */
#[tauri::command]
pub fn write_string(path_ref: &str, text: &str) -> io::Result<(), String> {
    if path_ref.is_empty() {
        return Err(format!("[Write String]\r\npath_ref is empty"));
    }

    match fs::write(path_ref, text) {
        Ok(()) => Ok(()),
        Err(error) => Err(format!(
            "[Write String]\r\nFailed to write the file\r\n{}",
            error
        )),
    }
}
/* .pdf .docx .xls .xlsx .ods .pptx .rtf .odt */
#[tauri::command]
pub fn write_bytes(path_ref: &str, text: &[u8]) -> io::Result<(), String> {
    if path_ref.is_empty() {
        return Err(format!("[Write Bytes]\r\npath_ref is empty"));
    }

    match fs::write(path_ref, text) {
        Ok(()) => Ok(()),
        Err(error) => Err(format!(
            "[Write Bytes]\r\n Failed to write the file\r\n{}",
            error
        )),
    }
}
