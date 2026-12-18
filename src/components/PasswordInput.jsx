import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordInput({
  id,
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  autoComplete,
  error,
  inputClassName = '',
  lang = 'en',
}) {
  const [visible, setVisible] = useState(false);
  const toggleLabel = visible
    ? lang === 'ar'
      ? 'إخفاء كلمة المرور'
      : 'Hide password'
    : lang === 'ar'
      ? 'إظهار كلمة المرور'
      : 'Show password';

  return (
    <div className="relative flex items-center">
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error && id ? `${id}-error` : undefined}
        className={`${inputClassName} pe-10`}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={toggleLabel}
        title={toggleLabel}
        className="absolute inset-e-2 text-black/50 hover:text-black dark:text-white/50 dark:hover:text-white p-1 cursor-pointer transition-colors"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}
