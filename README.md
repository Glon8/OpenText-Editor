# OpenText-Editor: A Full-Featured Text Editor

## Overview
A modern text editor, focusing on the frontend with a robust, customizable interface. The project leverages Tauri (Rust + React-Vite) to deliver a seamless, cross-platform experience with advanced features.

**Built with an offline-first approach**, OpenText-Editor prioritizes user privacy, local usage, and independence from cloud-based databases or external data services. The goal is to provide a capable editing environment without requiring users to send their documents or personal content to external cloud platforms.

**Designed for Comfort & Focus**: OpenText-Editor aims to provide a comfortable, intuitive, and familiar editing experience. Its interface is designed to feel natural and straightforward, keeping the focus on your work rather than unnecessary complexity, distractions, or intrusive features.

Currently developed and tested on desktop PCs, with future plans to adapt the interface for phones and tablets.

## Key Features
- **Offline-First & Privacy-Focused**: Designed to operate locally, without relying on cloud databases or sending document content to external cloud services.
- **Markdown Support**: A word-processor-ish toolbar with Markdown tools, split view modes, and formatting options.
- **Code Editing**: Syntax highlighting, line tracking, and advanced code features for `JavaScript`, `JSON`, `HTML`, `CSS`, and more.
- **Document Handling**: Supports 9+ document formats (`PDF`, `DOCX`, `XLSX`, etc.), with dedicated viewers for `PDF`, `DOCX`, and `Excel`.
- **Custom Header Toolbar**: A personalized feature allowing sticky mode positioning or draggable screen-wide navigation.
- **Built-in Help Center**: A dedicated Help tab providing actual in-app documentation, including descriptions of available features, supported languages, keyboard shortcuts, and a direct link to the GitHub repository.
- **Cross-Platform Direction**: Built with cross-platform compatibility in mind. Currently tested on PCs, with planned interface adaptations for phones and tablets.
- **Made By Claude**: Most of the frontend has been made by `Claude`. The imports, style, and architecture have been chosen for him to use upfront, using detailed prompting.

> **Note**: `ChatGPT` has been used to enhance and specify provided prompts, to keep `Claude` on track.

## Privacy & Offline Operation
OpenText-Editor is designed with privacy and local file management as core principles.

- **Offline by Design**: Intended to work without an internet connection, allowing users to access and work with their files locally.
- **Your Files Stay Yours**: No requirement to upload documents to cloud databases or external services just to view or edit them.
- **No Forced Cloud Integration**: No dependency on mandatory cloud syncing, automatic file uploads, or intrusive AI integrations interfering with your workflow.
- **Local File Control**: Your documents remain under your control, without requiring services like Microsoft OneDrive or other cloud platforms to manage your everyday editing tasks.

The idea is simple: **open your files, work on them, save them locally. No cloud dependency, no forced syncing, and no unnecessary data sharing.**

## Built-in Help & Documentation
OpenText-Editor includes a dedicated **Help tab**, designed to act as an actual in-app help provider rather than just a basic information page.

It provides users with accessible documentation about the application's functionality and available options.

The Help section includes:
- **Feature Descriptions**: Explanations of the editor's tools, capabilities, and available functionality.
- **Supported Languages**: A reference to the languages supported by the application.
- **Keyboard Shortcuts**: A dedicated list of available key bindings for faster navigation and operation.
- **GitHub Access**: A direct link to the project's GitHub repository for updates, source code, and further information.

The intention is to make the application easier to understand and navigate without requiring users to search externally for basic instructions.

## Cross-Platform Development
OpenText-Editor is built using Tauri, React, and Vite, with cross-platform compatibility as part of its development direction.

- **Current Platform**: Currently developed and tested on desktop PCs.
- **Future Mobile Support**: Plans to adapt the interface for phones and tablets.
- **Responsive Interface Goals**: Future adjustments will focus on screen dimensions, layout, navigation, and usability across different device sizes.
- **Desktop-First Development**: The current experience is primarily designed around PC screens, with mobile and tablet adaptation planned for future development.

Mobile and tablet compatibility is a planned development direction, not a currently advertised completed feature.

## Architecture
- **File Detection**: Automatically detects file extensions to determine mode (editable, markdown, code, document view).
- **Separate Display Modes**: Each document format (`PDF`, `DOCX`, etc.) uses its own viewer package, ensuring optimal performance.

## Tech Stack
- **Frontend**: React-Vite 19.3, Vite 8.4, PrimeIcons 8.1
- **Editing Tools**: CodeMirror 6.0, @codemirror/state, @codemirror/lang-javascript, @codemirror/lang-markdown, Marked 18.4
- **Viewers**: PDF.js 6.5, docx-preview 0.4, xlsx 0.18.5, papaparse 5.7, pptxjs 2.0, RTF.js 3.0, Katex 0.19, LaTeX.js 0.13.2, jszip 3.10
- **Styling**: Tailwind CSS 3.4.19 (with custom colors: chrome, line, ink, mute, accent) and system fonts for offline use.

## Supported Programming & Code File Types
OpenText-Editor supports code syntax highlight for the following file extensions:

- `.rs` - Rust
- `.js` - JavaScript
- `.mjs` - JavaScript Modules
- `.cjs` - CommonJS JavaScript
- `.jsx` - JavaScript XML (React)
- `.ts` - TypeScript
- `.tsx` - TypeScript XML (React)
- `.json` - JSON
- `.html` - HTML
- `.htm` - HTML
- `.css` - CSS
- `.py` - Python
- `.sql` - SQL

## Supported Document & File Types
OpenText-Editor supports viewing the following document and file formats:

- `.pdf` - PDF Documents
- `.docx` - Microsoft Word Documents
- `.xls` - Microsoft Excel Spreadsheets
- `.xlsx` - Microsoft Excel Spreadsheets
- `.ods` - OpenDocument Spreadsheets
- `.csv` - Comma-Separated Values
- `.pptx` - Microsoft PowerPoint Presentations
- `.rtf` - Rich Text Format
- `.odt` - OpenDocument Text
- `.tex` - LaTeX Documents

> **Important:** Document and file formats listed in this section are READ-ONLY. They can be opened and viewed, but not edited within the application.

## Application Localizations
OpenText-Editor currently supports two interface languages:

- `English`
- `Russian`

> **Note:** The application currently has only two localizations. Additional languages are not currently available.

## Installation
1. Clone the repository:
   `git clone https://github.com/Glon8/OpenText-Editor.git`
2. Navigate to the project folder:
   `cd ./your/opentext-editor/folder`
3. Install dependencies:
   `npm install`
4. Run the app:
   `npm run dev`

## Contributing
Pull requests are welcome! Contributions are encouraged.