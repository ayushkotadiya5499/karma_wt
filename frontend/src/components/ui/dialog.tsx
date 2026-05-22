import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: React.ReactNode;
}

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  hideCloseButton?: boolean;
}

export interface DialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface DialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface DialogTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

export interface DialogDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export interface DialogBodyProps extends React.HTMLAttributes<HTMLDivElement> {}

function cn(...inputs: (string | undefined | false | null)[]) {
  return twMerge(clsx(inputs));
}

const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-4xl',
};

// Context for Dialog state management
interface DialogContextType {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DialogContext = React.createContext<DialogContextType | null>(null);

const useDialogContext = () => {
  const context = React.useContext(DialogContext);
  if (!context) {
    throw new Error('Dialog components must be used within a Dialog provider');
  }
  return context;
};

// Main Dialog component
export const Dialog: React.FC<DialogProps> = ({ open, onOpenChange, children }) => {
  // Handle escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, onOpenChange]);

  // Prevent body scroll when dialog is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      <AnimatePresence>{open && children}</AnimatePresence>
    </DialogContext.Provider>
  );
};

Dialog.displayName = 'Dialog';

// Dialog Trigger (render prop pattern)
interface DialogTriggerProps extends React.HTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  asChild?: boolean;
}

export const DialogTrigger: React.FC<DialogTriggerProps> = ({
  children,
  asChild,
  ...props
}) => {
  const { onOpenChange } = useDialogContext();

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<{ onClick?: () => void }>, {
      onClick: () => onOpenChange(true),
    });
  }

  return (
    <button type="button" onClick={() => onOpenChange(true)} {...props}>
      {children}
    </button>
  );
};

DialogTrigger.displayName = 'DialogTrigger';

// Dialog Content
export const DialogContent: React.FC<DialogContentProps> = ({
  className,
  size = 'md',
  hideCloseButton = false,
  children,
  ...props
}) => {
  const { open, onOpenChange } = useDialogContext();

  const handleBackdropClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) {
        onOpenChange(false);
      }
    },
    [onOpenChange]
  );

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleBackdropClick}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Dialog Position */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className={cn(
                'relative w-full rounded-2xl shadow-2xl',
                'max-h-[85vh] overflow-hidden flex flex-col',
                sizeStyles[size],
                className
              )}
              style={{
                background: '#161B22',
                border: '1px solid #21262D',
                boxShadow: '0 24px 64px -12px rgba(0, 0, 0, 0.5), 0 12px 32px -8px rgba(0, 0, 0, 0.4), 0 0 40px rgba(255, 176, 0, 0.1)',
              }}
              role="dialog"
              aria-modal="true"
              {...props}
            >
              {/* Subtle glow effect */}
              <div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                style={{
                  background: 'radial-gradient(ellipse at top, rgba(255, 176, 0, 0.08) 0%, transparent 50%)',
                }}
              />

              {/* Content container */}
              <div className="relative z-10 flex flex-col max-h-[85vh]">
                {!hideCloseButton && (
                  <button
                    type="button"
                    onClick={() => onOpenChange(false)}
                    className={cn(
                      'absolute top-4 right-4 z-10 p-1.5 rounded-full',
                      'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]',
                      'transition-colors duration-150',
                      'hover:bg-[hsl(var(--accent))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary)/0.3)]'
                    )}
                    aria-label="Close dialog"
                  >
                    <X size={16} />
                  </button>
                )}
                {children}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

DialogContent.displayName = 'DialogContent';

// Dialog Header
export const DialogHeader: React.FC<DialogHeaderProps> = ({
  className,
  ...props
}) => (
  <div
    className={cn('flex flex-col gap-1.5 p-6 pb-0', className)}
    style={{ color: '#f0f6fc' }}
    {...props}
  />
);

DialogHeader.displayName = 'DialogHeader';

// Dialog Title
export const DialogTitle: React.FC<DialogTitleProps> = ({
  className,
  ...props
}) => (
  <h2
    className={cn(
      'text-lg font-semibold',
      className
    )}
    style={{ color: '#f0f6fc' }}
    {...props}
  />
);

DialogTitle.displayName = 'DialogTitle';

// Dialog Description
export const DialogDescription: React.FC<DialogDescriptionProps> = ({
  className,
  ...props
}) => (
  <p
    className={cn('text-sm', className)}
    style={{ color: '#8b949e' }}
    {...props}
  />
);

DialogDescription.displayName = 'DialogDescription';

// Dialog Body
export const DialogBody: React.FC<DialogBodyProps> = ({
  className,
  ...props
}) => (
  <div className={cn('flex-1 overflow-y-auto p-6', className)} {...props} />
);

DialogBody.displayName = 'DialogBody';

// Dialog Footer
export const DialogFooter: React.FC<DialogFooterProps> = ({
  className,
  ...props
}) => (
  <div
    className={cn(
      'flex items-center justify-end gap-3 p-6 pt-0',
      'sm:justify-end',
      className
    )}
    {...props}
  />
);

DialogFooter.displayName = 'DialogFooter';

// Confirmation Dialog preset
export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  variant?: 'default' | 'destructive';
  isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'default',
  isLoading = false,
}) => {
  const handleConfirm = () => {
    onConfirm?.();
  };

  const handleCancel = () => {
    onCancel?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm" hideCloseButton>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogFooter>
          <button
            type="button"
            onClick={handleCancel}
            disabled={isLoading}
            className={cn(
              'px-4 py-2 text-sm font-medium rounded-[var(--radius)]',
              'border border-[hsl(var(--border))] bg-transparent',
              'text-[hsl(var(--foreground))]',
              'hover:bg-[hsl(var(--accent))]',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary)/0.3)]',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className={cn(
              'px-4 py-2 text-sm font-semibold rounded-[var(--radius)]',
              'transition-all duration-150',
              'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[hsl(var(--popover))]',
              variant === 'destructive'
                ? 'bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))] hover:opacity-90 focus:ring-[hsl(var(--destructive)/0.5)]'
                : 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:opacity-90 focus:ring-[hsl(var(--primary)/0.5)]',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin h-4 w-4"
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
                Loading...
              </span>
            ) : (
              confirmText
            )}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

ConfirmDialog.displayName = 'ConfirmDialog';

export default Dialog;