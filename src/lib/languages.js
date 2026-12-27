import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import { rust } from '@codemirror/lang-rust';
import { markdown } from '@codemirror/lang-markdown';
import { GFM } from '@lezer/markdown';

const LANGS = {
  javascript: () => javascript(), jsx: () => javascript({ jsx: true }),
  typescript: () => javascript({ typescript: true }), tsx: () => javascript({ jsx: true, typescript: true }),
  json, html, css, python, sql, rust,
  markdown: () => markdown({ extensions: GFM }),
};
export const SUPPORTED_LANGUAGES = Object.keys(LANGS);
export const languageFor = (syntax) => (LANGS[syntax] ? LANGS[syntax]() : []);
