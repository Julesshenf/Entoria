import { useState } from 'react';
import { OrderFilter } from '../data/insects';

interface InsectImageProps {
  src: string;
  alt: string;
  order?: OrderFilter;
  className?: string;
  fallbackTitle?: string;
}

const ORDER_GRADIENTS: Record<OrderFilter, string> = {
  甲虫: 'from-[#e6dec9] via-[#f1ece0] to-[#d9d2b8]',
  鳞翅: 'from-[#dceaf2] via-[#ebf4f8] to-[#cde0eb]',
  蜻蜓: 'from-[#dbeae1] via-[#ecf4ee] to-[#c9dfd2]',
  螳螂: 'from-[#dfead7] via-[#eef5e9] to-[#cfe0c3]',
};

function BotanicalFallbackIcon({ order }: { order: OrderFilter }) {
  if (order === '鳞翅') {
    return (
      <svg viewBox="0 0 80 64" className="w-12 h-10 text-light-primary/70" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M40 20v26" />
        <path d="M36 16l4 4 4-4" />
        <path d="M39 26C27 14 11 16 13 31c1 9 12 10 26 4" />
        <path d="M41 26C53 14 69 16 67 31c-1 9-12 10-26 4" />
        <path d="M39 36c-11 4-19 14-12 20 5 4 11-4 12-12" />
        <path d="M41 36c11 4 19 14 12 20-5 4-11-4-12-12" />
      </svg>
    );
  }
  if (order === '蜻蜓') {
    return (
      <svg viewBox="0 0 80 64" className="w-12 h-10 text-light-primary/70" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="40" cy="14" r="3.5" />
        <path d="M40 18v34" />
        <path d="M39 22L10 18c-2 2-1 6 4 7l25 1" />
        <path d="M41 22l29-4c2 2 1 6-4 7l-25 1" />
        <path d="M39 28L16 30c-1 2 0 5 5 5l18-3" />
        <path d="M41 28l23 2c1 2 0 5-5 5l-18-3" />
      </svg>
    );
  }
  if (order === '螳螂') {
    return (
      <svg viewBox="0 0 80 64" className="w-12 h-10 text-light-primary/70" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M40 14l-4 6h8l-4-6z" />
        <path d="M40 20v16" />
        <path d="M40 36l-6 18" />
        <path d="M40 36l6 18" />
        <path d="M38 24L22 20l-6 12" />
        <path d="M42 24l16-4 6 12" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 64" className="w-12 h-10 text-light-secondary/75" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M40 8l-3 5m3-5l3 5m-3 0v7" />
      <ellipse cx="40" cy="36" rx="14" ry="18" />
      <path d="M40 20v34" />
      <path d="M26 30l-9-5m9 11l-11 0m12 9l-8 7" />
      <path d="M54 30l9-5m-9 11l11 0m-12 9l8 7" />
    </svg>
  );
}

export function InsectImage({ src, alt, order = '甲虫', className = 'w-full h-full object-cover', fallbackTitle }: InsectImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className={`w-full h-full bg-gradient-to-br ${ORDER_GRADIENTS[order]} flex flex-col items-center justify-center gap-1 p-2 text-center select-none`}>
        <BotanicalFallbackIcon order={order} />
        <span className="font-headline text-label-sm text-light-on-surface-variant truncate max-w-full">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
