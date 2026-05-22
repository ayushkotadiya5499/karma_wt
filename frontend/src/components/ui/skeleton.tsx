import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
  animation?: 'shimmer' | 'pulse' | 'none';
}

function cn(...inputs: (string | undefined | false | null)[]) {
  return twMerge(clsx(inputs));
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  variant = 'rectangular',
  width,
  height,
  animation = 'shimmer',
  style,
  ...props
}) => {
  const variantStyles = {
    text: 'rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-[var(--radius)]',
    card: 'rounded-[var(--radius)]',
  };

  const animationStyles = {
    shimmer: 'skeleton',
    pulse: 'animate-pulse',
    none: '',
  };

  return (
    <div
      className={cn(
        'bg-[hsl(var(--muted))]',
        variantStyles[variant],
        animationStyles[animation],
        className
      )}
      style={{
        width: width,
        height: height || (variant === 'text' ? '1em' : variant === 'circular' ? width || 40 : undefined),
        ...style,
      }}
      {...props}
    />
  );
};

Skeleton.displayName = 'Skeleton';

// Pre-built skeleton components for common use cases
export interface SkeletonTextProps extends Omit<SkeletonProps, 'variant' | 'height'> {
  lines?: number;
  lastLineWidth?: string;
}

export const SkeletonText: React.FC<SkeletonTextProps> = ({
  lines = 3,
  lastLineWidth = '60%',
  className,
  ...props
}) => {
  return (
    <div className={cn('space-y-2', className)} {...props}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          variant="text"
          width={index === lines - 1 ? lastLineWidth : '100%'}
        />
      ))}
    </div>
  );
};

SkeletonText.displayName = 'SkeletonText';

export interface SkeletonAvatarProps extends Omit<SkeletonProps, 'variant' | 'width' | 'height'> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const avatarSizes = {
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
};

export const SkeletonAvatar: React.FC<SkeletonAvatarProps> = ({
  size = 'md',
  className,
  ...props
}) => {
  const dimension = avatarSizes[size];

  return (
    <Skeleton
      variant="circular"
      width={dimension}
      height={dimension}
      className={cn('flex-shrink-0', className)}
      {...props}
    />
  );
};

SkeletonAvatar.displayName = 'SkeletonAvatar';

export interface SkeletonButtonProps extends Omit<SkeletonProps, 'variant' | 'width' | 'height'> {
  buttonSize?: 'sm' | 'md' | 'lg';
}

const buttonSizes = {
  sm: { width: 60, height: 28 },
  md: { width: 80, height: 36 },
  lg: { width: 100, height: 44 },
};

export const SkeletonButton: React.FC<SkeletonButtonProps> = ({
  buttonSize = 'md',
  className,
  ...props
}) => {
  const { width, height } = buttonSizes[buttonSize];

  return (
    <Skeleton
      variant="rectangular"
      width={width}
      height={height}
      className={cn('rounded-[var(--radius)]', className)}
      {...props}
    />
  );
};

SkeletonButton.displayName = 'SkeletonButton';

// Card skeleton for content loading states
export interface SkeletonCardProps extends Omit<SkeletonProps, 'variant'> {
  showImage?: boolean;
  showTitle?: boolean;
  showDescription?: boolean;
  showFooter?: boolean;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  showImage = true,
  showTitle = true,
  showDescription = true,
  showFooter = true,
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        'p-4 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-[var(--radius)] space-y-4',
        className
      )}
      {...props}
    >
      {showImage && (
        <Skeleton
          variant="rectangular"
          height={160}
          className="w-full"
        />
      )}
      {showTitle && (
        <div className="space-y-2">
          <Skeleton variant="text" width="70%" height={20} />
          <Skeleton variant="text" width="40%" height={14} />
        </div>
      )}
      {showDescription && <SkeletonText lines={2} />}
      {showFooter && (
        <div className="flex items-center gap-2 pt-2">
          <SkeletonAvatar size="sm" />
          <Skeleton variant="text" width="30%" />
        </div>
      )}
    </div>
  );
};

SkeletonCard.displayName = 'SkeletonCard';

// Table row skeleton
export interface SkeletonTableRowProps extends Omit<SkeletonProps, 'variant'> {
  columns?: number;
  showAvatar?: boolean;
}

export const SkeletonTableRow: React.FC<SkeletonTableRowProps> = ({
  columns = 4,
  showAvatar = false,
  className,
  ...props
}) => {
  return (
    <div className={cn('flex items-center gap-4 py-3', className)} {...props}>
      {showAvatar && <SkeletonAvatar size="sm" />}
      {Array.from({ length: columns }).map((_, index) => (
        <Skeleton
          key={index}
          variant="text"
          width={`${100 / columns}%`}
          height={16}
        />
      ))}
    </div>
  );
};

SkeletonTableRow.displayName = 'SkeletonTableRow';

export default Skeleton;