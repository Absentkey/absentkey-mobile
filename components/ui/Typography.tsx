import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { Text, TextProps } from 'react-native';

const typographyVariants = cva('text-stardust font-sans', {
    variants: {
        variant: {
            default: 'text-base',
            h1: 'text-4xl font-bold tracking-tight',
            h2: 'text-3xl font-semibold tracking-tight',
            h3: 'text-2xl font-semibold tracking-tight',
            h4: 'text-xl font-semibold tracking-tight',
            p: 'text-base leading-7',
            lead: 'text-xl text-muted',
            large: 'text-lg font-semibold',
            small: 'text-sm font-medium leading-none',
            muted: 'text-sm text-muted',
            mono: 'font-mono text-sm text-primary',
        },
        color: {
            default: 'text-stardust',
            muted: 'text-muted',
            primary: 'text-primary',
            accent: 'text-accent-cyan',
            destructive: 'text-destructive',
        }
    },
    defaultVariants: {
        variant: 'default',
        color: 'default',
    },
});

interface TypographyProps extends TextProps, VariantProps<typeof typographyVariants> { }

export function Typography({ className, variant, color, ...props }: TypographyProps) {
    return (
        <Text
            className={cn(typographyVariants({ variant, color, className }))}
            {...props}
        />
    );
}
