/**
 * Button UI component (shadcn/ui base)
 * Reusable button with Tailwind variants.
 *
 * Implemented in: Stage 14 (Frontend Development)
 */

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { className } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={twMerge(
          'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button };
