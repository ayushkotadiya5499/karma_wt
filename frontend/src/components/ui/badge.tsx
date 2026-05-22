import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'destructive'
  | 'outline'
  | 'pdf'
  | 'video'
  | 'youtube'
  | 'github'
  | 'article'
  | 'image'
  | 'notes'
  | 'easy'
  | 'medium'
  | 'hard';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  icon?: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]',
  primary: 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]',
  secondary: 'bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]',
  destructive: 'bg-[hsl(var(--destructive)/0.15)] text-[hsl(var(--destructive))]',
  outline: 'border border-[hsl(var(--border))] bg-transparent text-[hsl(var(--foreground))]',
  // Resource type colors
  pdf: 'bg-[hsl(0_70%_50%_/_0.15)] text-[hsl(0_70%_60%)]',
  video: 'bg-[hsl(210_80%_50%_/_0.15)] text-[hsl(210_80%_60%)]',
  youtube: 'bg-[hsl(0_75%_55%_/_0.15)] text-[hsl(0_75%_60%)]',
  github: 'bg-[hsl(220_70%_50%_/_0.15)] text-[hsl(220_70%_65%)]',
  article: 'bg-[hsl(160_60%_45%_/_0.15)] text-[hsl(160_60%_55%)]',
  image: 'bg-[hsl(280_60%_55%_/_0.15)] text-[hsl(280_60%_65%)]',
  notes: 'bg-[hsl(42_100%_50%_/_0.15)] text-[hsl(42_100%_55%)]',
  // Difficulty levels
  easy: 'bg-[hsl(160_60%_45%_/_0.15)] text-[hsl(160_60%_55%)]',
  medium: 'bg-[hsl(42_100%_50%_/_0.15)] text-[hsl(42_100%_55%)]',
  hard: 'bg-[hsl(0_70%_50%_/_0.15)] text-[hsl(0_70%_60%)]',
};

const sizeStyles = {
  sm: 'px-1.5 py-0.5 text-[10px]',
  md: 'px-2 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
};

function cn(...inputs: (string | undefined | false | null)[]) {
  return twMerge(clsx(inputs));
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'md',
  animated = false,
  icon,
  children,
  ...props
}) => {
  const badgeContent = (
    <span className={cn('inline-flex items-center gap-1 font-medium rounded-full', variantStyles[variant], sizeStyles[size], className)} {...props}>
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </span>
  );

  if (animated) {
    return (
      <motion.span
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        {badgeContent}
      </motion.span>
    );
  }

  return badgeContent;
};

Badge.displayName = 'Badge';

// Compound component for multiple badges
export interface BadgeGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  max?: number;
}

export const BadgeGroup: React.FC<BadgeGroupProps> = ({
  className,
  children,
  max,
  ...props
}) => {
  const childArray = React.Children.toArray(children);
  const displayChildren = max ? childArray.slice(0, max) : childArray;
  const remainingCount = max ? childArray.length - max : 0;

  return (
    <div className={cn('flex flex-wrap gap-1.5', className)} {...props}>
      {displayChildren}
      {remainingCount > 0 && (
        <Badge variant="secondary" size="sm">
          +{remainingCount}
        </Badge>
      )}
    </div>
  );
};

BadgeGroup.displayName = 'BadgeGroup';

export default Badge;