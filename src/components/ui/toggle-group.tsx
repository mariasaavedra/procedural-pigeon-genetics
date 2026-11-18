import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group';
import type { VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { toggleVariants } from '@/components/ui/toggle';
import { cn } from '@/lib/utils';

function ToggleGroup({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return (
    <ToggleGroupPrimitive.Root
      className={cn('inline-flex items-center rounded-md shadow-xs', className)}
      {...props}
    />
  );
}

/** Joined segments: square inner corners and a shared border. */
function ToggleGroupItem({
  className,
  variant = 'outline',
  size,
  ...props
}: ComponentProps<typeof ToggleGroupPrimitive.Item> & VariantProps<typeof toggleVariants>) {
  return (
    <ToggleGroupPrimitive.Item
      className={cn(
        toggleVariants({ variant, size }),
        'rounded-none shadow-none first:rounded-l-md last:rounded-r-md focus-visible:z-10 [&:not(:first-child)]:-ml-px',
        className,
      )}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
