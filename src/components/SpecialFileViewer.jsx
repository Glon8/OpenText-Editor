// Placeholder viewers. To add one: add a registry entry with `viewer: 'id'` and an entry here
// (swap the placeholder for a real component, e.g. PDF.js or Mammoth.js).
const VIEWERS = {
  pdf: { title: 'PDF document', icon: 'pi-file-pdf', note: 'A PDF.js viewer will be connected here.' },
  word: { title: 'Word document', icon: 'pi-file-word', note: 'A Mammoth.js viewer will be connected here.' },
};
export default function SpecialFileViewer({ config, name }) {
  const v = VIEWERS[config.viewer] || { title: 'Special file', icon: 'pi-file', note: 'No viewer is registered for this format yet.' };
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 bg-white text-center">
      <i className={`pi ${v.icon} text-4xl text-mute`} aria-hidden />
      <h2 className="text-base font-semibold">{name}</h2>
      <p className="text-sm text-mute">{v.title}. {v.note}</p>
      <p className="text-xs text-mute">Read-only. Editing and saving are not available for this format.</p>
    </div>
  );
}
