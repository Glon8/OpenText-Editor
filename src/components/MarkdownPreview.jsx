import { useDeferredValue, useMemo } from 'react';
import { renderMarkdown } from '../lib/markdown.js';

export default function MarkdownPreview({ content }) {
  const deferred = useDeferredValue(content);
  const html = useMemo(() => renderMarkdown(deferred), [deferred]);
  return (
    <div className="h-full overflow-y-auto bg-[#fcfcfd]">
      <article className="md-preview mx-auto max-w-[46rem] px-8 pb-24 pt-8" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
