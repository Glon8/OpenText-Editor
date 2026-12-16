export default function ToolButton({ icon, glyph, title, onClick, disabled, active, className = '', children }) {
  return (
    <button type="button" title={title} aria-label={title} aria-pressed={active} disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} onClick={onClick} className={`tb ${active ? 'tb-on' : ''} ${className}`}>
      {icon && <i className={`pi ${icon} text-[13px]`} aria-hidden />}{glyph}{children}
    </button>
  );
}
