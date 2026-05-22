import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Search } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  label?: string;
  helperText?: string;
  className?: string;
  id?: string;
}

function cn(...inputs: (string | undefined | false | null)[]) {
  return twMerge(clsx(inputs));
}

export const Select: React.FC<SelectProps> = ({
  value: controlledValue,
  defaultValue,
  onValueChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
  error = false,
  label,
  helperText,
  className,
  id,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue || '');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isControlled = controlledValue !== undefined;
  const selectedValue = isControlled ? controlledValue : internalValue;
  const selectedOption = options.find((opt) => opt.value === selectedValue);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (optionValue: string) => {
    if (!isControlled) {
      setInternalValue(optionValue);
    }
    onValueChange?.(optionValue);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const selectId = id || React.useId();

  return (
    <div className={cn('w-full', className)} ref={containerRef}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <button
          type="button"
          id={selectId}
          ref={inputRef}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            'flex h-10 w-full items-center justify-between rounded-[var(--radius)] border px-3 py-2',
            'bg-[hsl(var(--background))] text-sm',
            'transition-all duration-200',
            disabled && 'cursor-not-allowed opacity-50',
            !disabled && 'cursor-pointer hover:border-[hsl(var(--primary)/0.3)]',
            error
              ? 'border-[hsl(var(--destructive))]'
              : 'border-[hsl(var(--input))]',
            isOpen && !error && 'border-[hsl(var(--primary)/0.5)] ring-2 ring-[hsl(var(--primary)/0.2)]'
          )}
        >
          <span className={cn('flex items-center gap-2', !selectedOption && 'text-[hsl(var(--muted-foreground))]')}>
            {selectedOption?.icon && <span className="flex-shrink-0">{selectedOption.icon}</span>}
            {selectedOption?.label || placeholder}
          </span>
          <motion.span
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="flex-shrink-0 text-[hsl(var(--muted-foreground))]"
          >
            <ChevronDown size={16} />
          </motion.span>
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="absolute z-50 w-full mt-2 overflow-hidden rounded-[var(--radius)] border border-[hsl(var(--border))] bg-[hsl(var(--popover))] shadow-xl"
              style={{
                boxShadow: '0 16px 48px -12px hsl(0 0% 0% / 0.4), 0 8px 24px -8px hsl(0 0% 0% / 0.3)',
              }}
            >
              <div className="max-h-60 overflow-y-auto p-1">
                {options.length === 0 ? (
                  <div className="px-3 py-6 text-center text-sm text-[hsl(var(--muted-foreground))]">
                    No options available
                  </div>
                ) : (
                  options.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => !option.disabled && handleSelect(option.value)}
                      disabled={option.disabled}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm',
                        'transition-colors duration-150',
                        'focus:outline-none focus:bg-[hsl(var(--accent))]',
                        option.disabled
                          ? 'cursor-not-allowed opacity-50'
                          : 'cursor-pointer hover:bg-[hsl(var(--accent))]',
                        selectedValue === option.value && 'bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]'
                      )}
                    >
                      {option.icon && <span className="flex-shrink-0">{option.icon}</span>}
                      <div className="flex flex-col flex-1 text-left">
                        <span>{option.label}</span>
                        {option.description && (
                          <span className="text-xs text-[hsl(var(--muted-foreground))]">
                            {option.description}
                          </span>
                        )}
                      </div>
                      {selectedValue === option.value && (
                        <Check size={14} className="flex-shrink-0" />
                      )}
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {helperText && (
        <p
          className={cn(
            'mt-1.5 text-xs',
            error ? 'text-[hsl(var(--destructive))]' : 'text-[hsl(var(--muted-foreground))]'
          )}
        >
          {helperText}
        </p>
      )}
    </div>
  );
};

Select.displayName = 'Select';

// Searchable Select variant
export interface SearchableSelectProps extends SelectProps {
  searchable?: boolean;
  searchPlaceholder?: string;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  searchable = true,
  searchPlaceholder = 'Search...',
  ...props
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOptions = searchQuery
    ? props.options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          opt.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : props.options;

  const selectProps = {
    ...props,
    options: filteredOptions,
  };

  return (
    <div className="relative">
      <Select {...selectProps} />
      {searchable && (
        <div className="absolute top-1/2 -translate-y-1/2 left-3 pointer-events-none">
          <Search size={14} className="text-[hsl(var(--muted-foreground))]" />
        </div>
      )}
    </div>
  );
};

SearchableSelect.displayName = 'SearchableSelect';

export default Select;