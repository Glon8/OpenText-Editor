import { Component, Suspense, lazy } from 'react';
import { Notice, errText } from './viewers/common.jsx';

// Viewer ids come from the extension registry. Each viewer is loaded lazily, so its library is only
// downloaded when a matching file is opened. To add a format: registry entry + one line here.
const VIEWERS = {
  pdf: lazy(() => import('./viewers/PdfViewer.jsx')),
  docx: lazy(() => import('./viewers/DocxViewer.jsx')),
  spreadsheet: lazy(() => import('./viewers/SpreadsheetViewer.jsx')),
  csv: lazy(() => import('./viewers/CsvViewer.jsx')),
  presentation: lazy(() => import('./viewers/PptxViewer.jsx')),
  rtf: lazy(() => import('./viewers/RtfViewer.jsx')),
  odt: lazy(() => import('./viewers/OdtViewer.jsx')),
  latex: lazy(() => import('./viewers/LatexViewer.jsx')),
};

class Boundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() { return this.state.error ? <Notice error text={`This viewer failed: ${errText(this.state.error)}`} /> : this.props.children; }
}

export default function SpecialFileViewer({ config, name, content, bytes, toolbarSlot }) {
  const Viewer = VIEWERS[config.viewer];
  if (!Viewer) return <Notice text={`No viewer is registered for “${config.viewer}” files yet. The file is read-only.`} />;
  return (
    <Boundary key={name}>
      <Suspense fallback={<Notice text={`Loading viewer for ${name}…`} />}>
        <Viewer name={name} content={content} bytes={bytes} slot={toolbarSlot} />
      </Suspense>
    </Boundary>
  );
}
