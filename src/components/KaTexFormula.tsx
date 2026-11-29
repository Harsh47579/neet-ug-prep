'use client';

import React, { useMemo } from 'react';
import katex from 'katex';

interface KaTexFormulaProps {
  math: string;
  block?: boolean;
  className?: string;
}

export const KaTexFormula: React.FC<KaTexFormulaProps> = ({ math, block = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
      });
    } catch (error) {
      console.error('KaTeX error:', error);
      return `<span class="text-red-500 font-mono text-xs">${math}</span>`;
    }
  }, [math, block]);

  return (
    <span
      className={`inline-block ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
