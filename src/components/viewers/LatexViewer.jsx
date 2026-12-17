import { useMemo, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useT } from '../../lib/settings.jsx';
import { ToolButton, ViewerControls, Label, vo, errMsg } from './common.jsx';

const ENVS = 'equation\\*?|align\\*?|gather\\*?|alignat\\*?';
const MATH = new RegExp(String.raw`\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|(\\begin\{(${ENVS})\}[\s\S]+?\\end\{\5\})|(?<!\\)\$([^$\n]+?)(?<!\\)\$`, 'g');

// KaTeX renders math only. Text outside math is shown as written; math KaTeX cannot parse is shown as source.
function parse(src) {
  const body = /\\begin\{document\}([\s\S]*?)(\\end\{document\}|$)/.exec(src)?.[1] ?? src;
  const out = []; let last = 0, ok = 0, bad = 0;
  for (const m of body.matchAll(MATH)) {
    if (m.index > last) out.push({ t: 'text', v: body.slice(last, m.index) });
    const display = m[6] === undefined, tex = m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[6];
    try {
      // trust:false is KaTeX's safe mode: no \href/\includegraphics/\url, so output carries no active content.
      out.push({ t: 'math', html: katex.renderToString(tex, { displayMode: display, throwOnError: true, trust: false, strict: 'ignore', output: 'htmlAndMathml' }), display }); ok++;
    } catch (e) { out.push({ t: 'bad', v: m[0], err: e.message }); bad++; }
    last = m.index + m[0].length;
  }
  if (last < body.length) out.push({ t: 'text', v: body.slice(last) });
  return { parts: out, ok, bad };
}

export default function LatexViewer({ content, slot }) {
  const t = useT();
  const [source, setSource] = useState(false);
  const { parts, ok, bad } = useMemo(() => parse(content), [content]);
  const fallback = source || ok === 0;
  return (
    <div className="h-full overflow-auto bg-paper">
      <ViewerControls slot={slot}>
        <ToolButton icon="pi-eye" title={t('v.latex.rendered')} className={vo(1)} active={!fallback} disabled={ok === 0} onClick={() => setSource(false)} />
        <ToolButton icon="pi-code" title={t('v.latex.source')} className={vo(2)} active={fallback} onClick={() => setSource(true)} />
        <Label className={vo(3, true)}>{bad ? t('v.latex.countBad', { ok, bad }) : t('v.latex.count', { ok })}</Label>
      </ViewerControls>
      <div className="mx-auto max-w-[52rem] px-8 py-6">
        <p className="mb-4 rounded bg-chrome px-3 py-1.5 text-xs text-mute">
          {ok === 0 ? t('v.latex.none') : t('v.latex.note')}
        </p>
        {fallback ? <pre className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed">{content}</pre> : (
          <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
            {parts.map((p, i) => p.t === 'text' ? <span key={i}>{p.v}</span>
              : p.t === 'math' ? <span key={i} className={p.display ? 'my-2 block overflow-x-auto text-center' : ''} dangerouslySetInnerHTML={{ __html: p.html }} />
              : <code key={i} title={p.err} className="rounded bg-red-50 px-1 text-red-800">{p.v}</code>)}
          </div>
        )}
      </div>
    </div>
  );
}
