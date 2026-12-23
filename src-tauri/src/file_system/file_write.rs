use std::fs;
use std::io;
/* .txt .log .md .markdown .rs .js .mjs .cjs .jsx .ts .tsx .json .html .htm .css .py .sql .csv .tex */
#[tauri::command]
pub fn write_string(path_ref: &str, text: &str) -> io::Result<()> {
    if path_ref.is_empty() {
        return Ok(());
    }

    fs::write(path_ref, text).expect("[Write] Failed to write the file");
}
/* .pdf .docx .xls .xlsx .ods .pptx .rtf .odt */
#[tauri::command]
pub fn write_bytes(path_ref: &str, text: &[u8]) -> io::Result<()> {
    if path_ref.is_empty() {
        return Ok(());
    }

    fs::write(path_ref, text).expect("[Write] Failed to write the file");
}
