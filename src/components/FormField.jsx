export default function FormField({ label, name, type = 'text', value, onChange, options, textarea = false, className = '', ...props }) {
  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={name}>{label}</label>
      {options ? (
        <select id={name} name={name} value={value ?? ''} onChange={onChange} {...props}>
          <option value="">Selecione</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      ) : textarea ? (
        <textarea id={name} name={name} value={value ?? ''} onChange={onChange} {...props} />
      ) : (
        <input id={name} name={name} type={type} value={value ?? ''} onChange={onChange} {...props} />
      )}
    </div>
  );
}
