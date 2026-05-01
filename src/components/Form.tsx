import { cn } from '@/lib/utils';

interface FormFieldProps {
  label: string;
  name: string;
  required?: boolean;
  error?: string;
  helper?: string;
  children: React.ReactNode;
}

export function FormField({
  label,
  name,
  required = false,
  error,
  helper,
  children,
}: FormFieldProps) {
  return (
    <div className="mb-4">
      <label htmlFor={name} className="label">
        {label}
        {required && <span className="text-danger-500 ml-1">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-danger-500">{error}</p>}
      {helper && !error && <p className="mt-1 text-sm text-gray-500">{helper}</p>}
    </div>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helper?: string;
}

export function Input({ label, error, helper, className, ...props }: InputProps) {
  const inputClasses = cn(
    'input-field',
    error ? 'border-danger-500 focus:ring-danger-500' : '',
    className
  );

  if (label) {
    return (
      <FormField label={label} name={props.name || ''} required={props.required} error={error} helper={helper}>
        <input className={inputClasses} {...props} />
      </FormField>
    );
  }

  return <input className={inputClasses} {...props} />;
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helper?: string;
}

export function Textarea({ label, error, helper, className, ...props }: TextareaProps) {
  const textareaClasses = cn(
    'input-field min-h-[100px] resize-y',
    error ? 'border-danger-500 focus:ring-danger-500' : '',
    className
  );

  if (label) {
    return (
      <FormField label={label} name={props.name || ''} required={props.required} error={error} helper={helper}>
        <textarea className={textareaClasses} {...props} />
      </FormField>
    );
  }

  return <textarea className={textareaClasses} {...props} />;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helper?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, error, helper, options, className, ...props }: SelectProps) {
  const selectClasses = cn(
    'input-field',
    error ? 'border-danger-500 focus:ring-danger-500' : '',
    className
  );

  const selectElement = (
    <select className={selectClasses} {...props}>
      <option value="">请选择</option>
      {options.map((option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  if (label) {
    return (
      <FormField label={label} name={props.name || ''} required={props.required} error={error} helper={helper}>
        {selectElement}
      </FormField>
    );
  }

  return selectElement;
}

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Checkbox({ label, className, ...props }: CheckboxProps) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        className={cn(
          'w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500',
          className
        )}
        {...props}
      />
      {label && <span className="text-sm text-gray-700">{label}</span>}
    </label>
  );
}

interface TagInputProps {
  label?: string;
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
  error?: string;
  helper?: string;
  required?: boolean;
}

export function TagInput({
  label,
  value,
  onChange,
  placeholder = '输入后按回车添加',
  suggestions = [],
  error,
  helper,
  required = false,
}: TagInputProps) {
  const [inputValue, setInputValue] = React.useState('');
  const [showSuggestions, setShowSuggestions] = React.useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      if (!value.includes(inputValue.trim())) {
        onChange([...value, inputValue.trim()]);
      }
      setInputValue('');
      setShowSuggestions(false);
    }
  };

  const removeTag = (tagToRemove: string) => {
    onChange(value.filter((tag) => tag !== tagToRemove));
  };

  const addSuggestion = (suggestion: string) => {
    if (!value.includes(suggestion)) {
      onChange([...value, suggestion]);
    }
    setShowSuggestions(false);
  };

  const filteredSuggestions = suggestions.filter(
    (s) => s.toLowerCase().includes(inputValue.toLowerCase()) && !value.includes(s)
  );

  const inputElement = (
    <div className="relative">
      <div className="input-field flex flex-wrap gap-2 min-h-[42px]">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2 py-1 bg-primary-100 text-primary-800 rounded-md text-sm"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="hover:text-primary-600"
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowSuggestions(e.target.value.length > 0);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => inputValue && setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          placeholder={value.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[100px] outline-none bg-transparent"
        />
      </div>
      {showSuggestions && filteredSuggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {filteredSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addSuggestion(suggestion)}
              className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  if (label) {
    return (
      <FormField label={label} name="" required={required} error={error} helper={helper}>
        {inputElement}
      </FormField>
    );
  }

  return inputElement;
}
