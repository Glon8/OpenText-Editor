import ToolButton from './ToolButton.jsx';
const MODES = [
  { id: 'markdown', label: 'Markdown', icon: 'pi-pencil', title: 'Markdown mode' },
  { id: 'plain', label: 'Plain', icon: 'pi-align-left', title: 'Plain text mode' },
  { id: 'split', label: 'Split', icon: 'pi-objects-column', title: 'Split view: source and preview' },
];
export default function EditorModeSwitcher({ current, isMarkdownDoc, canPreview, onChange, vertical }) {
  return (
    <div role="group" aria-label="Editor mode" className={`flex ${vertical ? 'justify-between' : ''} gap-0.5 rounded-md bg-black/[.05] p-0.5`}>
      {MODES.map((m) => (
        <ToolButton key={m.id} icon={m.icon} active={current === m.id} onClick={() => onChange(m.id)}
          disabled={!isMarkdownDoc || (m.id === 'split' && !canPreview)} title={m.title}>
          {!vertical && <span className="text-xs">{m.label}</span>}
        </ToolButton>
      ))}
    </div>
  );
}
