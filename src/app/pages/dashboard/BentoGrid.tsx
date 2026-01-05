import React, { ReactNode } from 'react';
import './BentoGrid.css';

interface BentoGridItemProps {
  children: ReactNode;
  className?: string;
  colSpan?: number | { default?: number; md?: number; lg?: number; xl?: number; xxl?: number };
  rowSpan?: number | { default?: number; md?: number; lg?: number; xl?: number; xxl?: number };
  style?: React.CSSProperties;
}

export const BentoGridItem: React.FC<BentoGridItemProps> = ({
  children,
  className = '',
  colSpan = 1,
  rowSpan = 1,
  style = {},
}) => {
  const getSpanClasses = (span: number | { default?: number; md?: number; lg?: number; xl?: number; xxl?: number }, type: 'col' | 'row') => {
    if (typeof span === 'number') {
      return `bento-${type}-span-${span}`;
    }
    
    const classes: string[] = [];
    if (span.default) classes.push(`bento-${type}-span-${span.default}`);
    if (span.md) classes.push(`bento-${type}-span-md-${span.md}`);
    if (span.lg) classes.push(`bento-${type}-span-lg-${span.lg}`);
    if (span.xl) classes.push(`bento-${type}-span-xl-${span.xl}`);
    if (span.xxl) classes.push(`bento-${type}-span-xxl-${span.xxl}`);
    
    return classes.join(' ');
  };

  return (
    <div
      className={`bento-grid-item ${getSpanClasses(colSpan, 'col')} ${getSpanClasses(rowSpan, 'row')} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
};

interface BentoGridProps {
  children: ReactNode;
  className?: string;
  columns?: number | { default?: number; md?: number; lg?: number; xl?: number; xxl?: number };
  gap?: number | string | { default?: string | number; md?: string | number; lg?: string | number; xl?: string | number; xxl?: string | number };
}

export const BentoGrid: React.FC<BentoGridProps> = ({
  children,
  className = '',
  columns = 12,
  gap = '1.25rem',
}) => {
  const getColumnsStyle = (): React.CSSProperties => {
    if (typeof columns === 'number') {
      return { '--bento-columns': columns } as React.CSSProperties;
    }
    
    return {
      '--bento-columns': columns.default || 12,
      '--bento-columns-md': columns.md || columns.default || 12,
      '--bento-columns-lg': columns.lg || columns.md || columns.default || 12,
      '--bento-columns-xl': columns.xl || columns.lg || columns.md || columns.default || 12,
      '--bento-columns-xxl': columns.xxl || columns.xl || columns.lg || columns.md || columns.default || 12,
    } as React.CSSProperties;
  };

  const getGapStyle = (): React.CSSProperties => {
    if (typeof gap === 'number') {
      return { '--bento-gap': `${gap}px` } as React.CSSProperties;
    }
    if (typeof gap === 'string') {
      return { '--bento-gap': gap } as React.CSSProperties;
    }
    
    // Object with breakpoints
    return {
      '--bento-gap': typeof gap.default === 'number' ? `${gap.default}px` : gap.default || '1rem',
      '--bento-gap-md': typeof gap.md === 'number' ? `${gap.md}px` : gap.md || gap.default || '1rem',
      '--bento-gap-lg': typeof gap.lg === 'number' ? `${gap.lg}px` : gap.lg || gap.md || gap.default || '1rem',
      '--bento-gap-xl': typeof gap.xl === 'number' ? `${gap.xl}px` : gap.xl || gap.lg || gap.md || gap.default || '1rem',
      '--bento-gap-xxl': typeof gap.xxl === 'number' ? `${gap.xxl}px` : gap.xxl || gap.xl || gap.lg || gap.md || gap.default || '1rem',
    } as React.CSSProperties;
  };

  return (
    <div
      className={`bento-grid ${className}`}
      style={{
        ...getColumnsStyle(),
        ...getGapStyle(),
      } as React.CSSProperties}
    >
      {children}
    </div>
  );
};

