import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles = {
  primary: `
    bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--primary-light))]
    text-[hsl(var(--primary-foreground))]
    shadow-[0_4px_16px_-4px_hsl(var(--primary)/0.4)]
    hover:shadow-[0_8px_24px_-4px_hsl(var(--primary)/0.5)]
  `,
  secondary: `
    bg-[hsl(var(--secondary))]
    text-[hsl(var(--secondary-foreground))]
    hover:bg-[hsl(var(--accent))]
  `,
  ghost: `
    bg-transparent
    text-[hsl(var(--foreground))]
    hover:bg-[hsl(var(--accent))]
  `,
  destructive: `
    bg-[hsl(var(--destructive))]
    text-[hsl(var(--destructive-foreground))]
    hover:opacity-90
  `,
  outline: `
    bg-transparent
    border-2 border-[hsl(var(--border))]
    text-[hsl(var(--foreground))]
    hover:border-[hsl(var(--primary)/0.5)]
    hover:text-[hsl(var(--primary))]
  `,
};

const sizeStyles = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

function cn(...inputs: (string | undefined | false | null)[]) {
  return twMerge(clsx(inputs));
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: disabled || isLoading ? 1 : 1.02 }}
        whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
        transition={{ duration: 0.15 }}
        className={cn(
          'relative inline-flex items-center justify-center gap-2 font-semibold rounded-[var(--radius)]',
          'transition-all duration-200 ease-out',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring)/0.5)] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--background))]',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {!isLoading && leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        <span className={isLoading ? 'invisible' : ''}>{children}</span>
        {!isLoading && rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export default Button;