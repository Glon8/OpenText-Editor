import ToolButton from './ToolButton.jsx';
import Dropdown from './Dropdown.jsx';
import { mdCommands as c } from '../lib/markdownCommands.js';

const Sep = ({ vertical }) => <span aria-hidden className={vertical ? 'col-span-full my-0.5 h-px bg-line' : 'mx-0.5 h-5 w-px bg-line'} />;

export default function MarkdownToolbar({ view, enabled, linked, vertical, placement, autoFlip, openId, setOpenId }) {
  const go = (fn, ...a) => () => view && enabled && fn(view, ...a);
  const dis = !enabled || !view;
  const B = (p) => <ToolButton disabled={dis} {...p} />;
  return (
    <div role="toolbar" aria-label="Markdown formatting" className={vertical ? 'grid grid-cols-3 gap-0.5' : 'flex items-center gap-0.5'}>
      {B({ title: 'Bold (Ctrl+B)', glyph: <b className="font-serif text-[15px]">B</b>, onClick: go(c.bold) })}
      {B({ title: 'Italic (Ctrl+I)', glyph: <i className="font-serif text-[15px]">I</i>, onClick: go(c.italic) })}
      {B({ title: 'Strikethrough', glyph: <s className="font-serif text-[14px]">S</s>, onClick: go(c.strike) })}
      {B({ title: 'Highlight', glyph: <span className="rounded-sm bg-amber-200 px-1 font-serif text-[13px] leading-4">ab</span>, onClick: go(c.highlight) })}
      <Sep vertical={vertical} />
      <Dropdown id="heading" openId={openId} setOpenId={dis ? () => {} : setOpenId} placement={placement} autoFlip={autoFlip} title="Heading style"
        glyph={<span className="font-serif text-[14px] font-semibold">H</span>} panelClass="min-w-40">
        {(close) => [0, 1, 2, 3, 4, 5, 6].map((l) => (
          <button key={l} role="menuitem" type="button" className="mi" onMouseDown={(e) => e.preventDefault()}
            onClick={() => { close(); go(c.heading, l)(); }}>
            <span style={{ fontSize: l ? 17 - l : 13, fontWeight: l ? 650 : 400 }}>{l ? `Heading ${l}` : 'Paragraph'}</span>
          </button>
        ))}
      </Dropdown>
      <Sep vertical={vertical} />
      {B({ title: 'Bulleted list', icon: 'pi-list', onClick: go(c.bullet) })}
      {B({ title: 'Numbered list', icon: 'pi-sort-numeric-down', onClick: go(c.number) })}
      {B({ title: 'Blockquote', icon: 'pi-comment', onClick: go(c.quote) })}
      <Sep vertical={vertical} />
      {B({ title: 'Inline code', icon: 'pi-code', onClick: go(c.inlineCode) })}
      {B({ title: 'Code block', glyph: <span className="font-mono text-[11px] font-semibold">{'{}'}</span>, onClick: go(c.codeBlock) })}
      <Sep vertical={vertical} />
      {B({ title: linked ? 'Selection is already a hyperlink' : 'Hyperlink (Ctrl+K)', icon: 'pi-link', disabled: dis || linked, onClick: go(c.link) })}
      {B({ title: 'Image', icon: 'pi-image', onClick: go(c.image) })}
      {B({ title: 'Horizontal rule', icon: 'pi-minus', onClick: go(c.rule) })}
    </div>
  );
}
