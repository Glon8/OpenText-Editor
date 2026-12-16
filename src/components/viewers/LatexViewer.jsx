import { useMemo, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { ToolButton, ViewerControls, Label, vo } from './common.jsx';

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
  const [source, setSource] = useState(false);
  const { parts, ok, bad } = useMemo(() => parse(content), [content]);
  const fallback = source || ok === 0;
  return (
    <div className="h-full overflow-auto bg-white">
      <ViewerControls slot={slot}>
        <ToolButton icon="pi-eye" title="Rendered math" className={vo(1)} active={!fallback} disabled={ok === 0} onClick={() => setSource(false)} />
        <ToolButton icon="pi-code" title="Source" className={vo(2)} active={fallback} onClick={() => setSource(true)} />
        <Label className={vo(3,true)}>{ok} rendered{bad ? ` · ${bad} unsupported` : ''}</Label>
      </ViewerControls>
      <div className="mx-auto max-w-[52rem] px-8 py-6">
        <p className="mb-4 rounded bg-chrome px-3 py-1.5 text-xs text-mute">
          {ok === 0 ? 'No math expressions KaTeX can render were found, so the source is shown.' : 'KaTeX renders math only. This is not a compiled LaTeX document; text outside math is shown as written.'}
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
