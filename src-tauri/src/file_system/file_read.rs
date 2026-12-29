use std::fs;
/*
    1. read file as bytes
    2. attempt to convert bytes to utf-8
    3. return the data bytes
*/
#[tauri::command]
pub fn read(path_ref: &str) -> Result<Vec<u8>, String> {
    if path_ref.is_empty() {
        return Err(format!("[Read File]\r\npath_ref is empty"));
    }

    match fs::read(path_ref) {
        Ok(result) => Ok(result),
        Err(error) => Err(format!( "[Read File]\r\nFailed to read the file\r\n{}", error )),
    }
}
