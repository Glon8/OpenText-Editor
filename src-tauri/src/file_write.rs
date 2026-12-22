use std::fs;
/*
.txt
.log
.md
.markdown
.rs
.js
.mjs
.cjs
.jsx
.ts
.tsx
.json
.html
.htm
.css
.py
.sql
.csv
.tex
*/
pub fn write_string(path_ref: &str, text: &str) {
    if path_ref.is_empty() {
        return;
    }

    fs::write(path_ref, text).expect("[Write] Failed to write the file");
}
/*
.pdf
.docx
.xls
.xlsx
.ods
.pptx
.rtf
.odt
*/
pub fn write_bytes(path_ref: &str, text: &[u8]) {
    if path_ref.is_empty() {
        return;
    }

    fs::write(path_ref, text).expect("[Write] Failed to write the file");
}