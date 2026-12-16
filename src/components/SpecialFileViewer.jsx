import { Component, Suspense, lazy } from 'react';
import { Notice, errText } from './viewers/common.jsx';
import { useT } from '../lib/settings.jsx';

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
  render() { return this.state.error ? <Notice error text={this.props.fmt(errText(this.state.error))} /> : this.props.children; }
}

// `scheme-light` re-declares the light colour tokens, so documents are never recoloured by dark mode.
export default function SpecialFileViewer({ config, name, content, bytes, toolbarSlot }) {
  const t = useT(), Viewer = VIEWERS[config.viewer];
  if (!Viewer) return <div className="scheme-light h-full"><Notice text={t('v.noViewer', { viewer: config.viewer })} /></div>;
  return (
    <div className="scheme-light h-full">
      <Boundary key={name} fmt={(msg) => t('v.failed', { msg })}>
        <Suspense fallback={<Notice text={t('v.loading', { name })} />}>
          <Viewer name={name} content={content} bytes={bytes} slot={toolbarSlot} />
        </Suspense>
      </Boundary>
    </div>
  );
}
