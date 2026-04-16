import { classNames } from '../../lib/utils';

export default function FormField({
  label,
  error,
  helperText,
  as = 'input',
  options = [],
  className,
  dark = false,
  ...props
}) {
  const Element = as === 'textarea' ? 'textarea' : as === 'select' ? 'select' : 'input';
  const shellClass = dark ? 'field-shell-dark' : 'field-shell';

  return (
    <label className="block">
      {label ? (
        <span
          className={`mb-2 block text-sm font-semibold ${
            dark ? 'text-slate-200' : 'text-slate-700'
          }`}
        >
          {label}
        </span>
      ) : null}
      <Element className={classNames(shellClass, className)} {...props}>
        {as === 'select'
          ? options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))
          : props.children}
      </Element>
      {error ? <p className="mt-2 text-sm font-medium text-rose-600">{error}</p> : null}
      {!error && helperText ? <p className="mt-2 text-sm text-slate-500">{helperText}</p> : null}
    </label>
  );
}
