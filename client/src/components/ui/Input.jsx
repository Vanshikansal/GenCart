import React, { useId } from 'react';
import { cn } from '../../lib/utils';

export const Input = React.forwardRef(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      type = 'text',
      className = '',
      id: customId,
      disabled = false,
      required = false,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = customId || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold uppercase tracking-wider text-surface-600 dark:text-surface-300"
          >
            {label}
            {required && <span className="text-rose-500 ml-1">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 text-surface-400 dark:text-surface-500 pointer-events-none">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={type}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={cn(
              'w-full bg-white dark:bg-surface-900 border rounded-xl px-4 py-2.5 text-sm transition-all duration-150',
              'text-surface-900 dark:text-surface-100 placeholder:text-surface-400 dark:placeholder:text-surface-500',
              'focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-surface-950',
              leftIcon ? 'pl-11' : '',
              rightIcon ? 'pr-11' : '',
              error
                ? 'border-rose-500/80 focus:ring-rose-500'
                : 'border-surface-300 dark:border-surface-800 focus:border-brand-500 focus:ring-brand-500/20',
              disabled && 'opacity-60 cursor-not-allowed bg-surface-100 dark:bg-surface-800',
              className
            )}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3.5 text-surface-400 dark:text-surface-500">
              {rightIcon}
            </div>
          )}
        </div>

        {error && (
          <p id={errorId} className="text-xs text-rose-500 mt-0.5">
            {error}
          </p>
        )}

        {!error && helperText && (
          <p id={helperId} className="text-xs text-surface-500 dark:text-surface-400 mt-0.5">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
