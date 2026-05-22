import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'interactive' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

function cn(...inputs: (string | undefined | false | null)[]) {
  return twMerge(clsx(inputs));
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', padding = 'md', children, ...props }, ref) => {
    const baseStyles = `
      relative overflow-hidden
      bg-[hsl(var(--card))]
      border border-[hsl(var(--border))]
      rounded-[var(--radius)]
      transition-all duration-300 ease-out
    `;

    if (variant === 'interactive') {
      return (
        <motion.div
          ref={ref}
          whileHover={{ y: -2, scale: 1.005 }}
          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          className={cn(
            baseStyles,
            paddingStyles[padding],
            'cursor-pointer group',
            className
          )}
          style={{
            boxShadow: '0 4px 16px -4px hsl(var(--primary)/0.05)',
          }}
          {...props}
        >
          <div
            className="absolute inset-0 rounded-[var(--radius)] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: 'linear-gradient(135deg, hsl(var(--primary)/0.1) 0%, transparent 50%, hsl(var(--primary)/0.05) 100%)',
              pointerEvents: 'none',
            }}
          />
          <div
            className="absolute inset-0 rounded-[var(--radius)] border border-transparent group-hover:border-[hsl(var(--primary)/0.2)] transition-colors duration-300"
          />
          <div className="relative z-10">{children}</div>
        </motion.div>
      );
    }

    if (variant === 'elevated') {
      return (
        <motion.div
          ref={ref}
          whileHover={{ y: -4, scale: 1.01 }}
          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          className={cn(
            baseStyles,
            paddingStyles[padding],
            'group',
            className
          )}
          style={{
            boxShadow: '0 8px 32px -8px hsl(var(--primary)/0.1)',
          }}
          {...props}
        >
          <div
            className="absolute inset-0 rounded-[var(--radius)] opacity-0 group-hover:opacity-100 transition-opacity duration-400"
            style={{
              background: 'radial-gradient(ellipse at top, hsl(var(--primary)/0.08) 0%, transparent 60%)',
              pointerEvents: 'none',
            }}
          />
          <div
            className="absolute inset-0 rounded-[var(--radius)] border border-[hsl(var(--border))] group-hover:border-[hsl(var(--primary)/0.3)] transition-colors duration-300"
          />
          <div className="relative z-10">{children}</div>
        </motion.div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(baseStyles, paddingStyles[padding], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

// Card Sub-components
export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1.5 pb-4', className)}
      {...props}
    />
  )
);
CardHeader.displayName = 'CardHeader';

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

export const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn('text-lg font-semibold leading-none tracking-tight text-[hsl(var(--card-foreground))]', className)}
      {...props}
    />
  )
);
CardTitle.displayName = 'CardTitle';

export interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export const CardDescription = React.forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('text-sm text-[hsl(var(--muted-foreground))]', className)}
      {...props}
    />
  )
);
CardDescription.displayName = 'CardDescription';

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('pt-0', className)} {...props} />
  )
);
CardContent.displayName = 'CardContent';

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center pt-4', className)}
      {...props}
    />
  )
);
CardFooter.displayName = 'CardFooter';

export default Card;