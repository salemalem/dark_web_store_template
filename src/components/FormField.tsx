interface FormFieldProps {
  label: string
  name: string
  type?: 'text' | 'number' | 'textarea' | 'select'
  required?: boolean
  placeholder?: string
  options?: Array<{ value: string; label: string }>
  rows?: number
  cols?: number
  size?: number
  step?: string
  min?: string
}

export default function FormField({
  label,
  name,
  type = 'text',
  required = false,
  placeholder = '',
  options = [],
  rows = 5,
  cols = 50,
  size = 50,
  step,
  min,
}: FormFieldProps) {
  const renderInput = () => {
    if (type === 'textarea') {
      return (
        <textarea
          id={name}
          name={name}
          required={required}
          rows={rows}
          cols={cols}
          placeholder={placeholder}
        />
      )
    }

    if (type === 'select') {
      return (
        <select id={name} name={name} required={required}>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )
    }

    return (
      <input
        type={type}
        id={name}
        name={name}
        required={required}
        placeholder={placeholder}
        size={size}
        step={step}
        min={min}
      />
    )
  }

  return (
    <tr>
      <td>
        <label htmlFor={name}>{label}</label>
      </td>
      <td>{renderInput()}</td>
    </tr>
  )
}
