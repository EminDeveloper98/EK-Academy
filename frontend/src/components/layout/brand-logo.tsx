import Image from 'next/image';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
  markClassName?: string;
  textClassName?: string;
  showText?: boolean;
}

export function BrandLogo({
  className,
  markClassName,
  textClassName,
  showText = true,
}: BrandLogoProps) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <Image
        src="/ek-academy-logo.jpeg"
        alt=""
        width={44}
        height={44}
        priority
        className={cn('h-9 w-9 shrink-0 object-contain', markClassName)}
      />
      {showText && (
        <span className={cn('font-display text-xl font-bold tracking-tight', textClassName)}>
          EK Academy
        </span>
      )}
    </span>
  );
}
