function FieldRenderer({ field, value, error, onChange }) {
  const inputPlaceholder =
    field.type === "email" ? "you@example.com" : `Enter ${field.label}`;

  return (
    <div className="field fade-in">
      <span className="label">{field.label}</span>

      {field.type === "select" && (
        <select
          className="select"
          value={value || ""}
          onChange={e => onChange(e.target.value)}
          aria-invalid={!!error}
        >
          <option value="">Select</option>
          {field.options?.map(opt => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )}

      {field.type === "checkbox" && (
        <label className="checkbox">
          <input
            type="checkbox"
            checked={!!value}
            onChange={e => onChange(e.target.checked)}
            aria-invalid={!!error}
          />
          <span>{field.label}</span>
        </label>
      )}

      {field.type !== "select" && field.type !== "checkbox" && (
        <input
          className="input"
          type={field.type}
          value={value || ""}
          onChange={e => onChange(e.target.value)}
          placeholder={inputPlaceholder}
          aria-invalid={!!error}
        />
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default FieldRenderer;
