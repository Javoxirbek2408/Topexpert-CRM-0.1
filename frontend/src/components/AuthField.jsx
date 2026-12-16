export default function AuthField({ id, label, error, hint, children, className = "" }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-semibold text-tt-ink">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p aria-live="polite" className="text-xs font-medium text-[#B42318]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-tt-muted">{hint}</p>
      ) : null}
    </div>
  );
}