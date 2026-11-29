'use client';

import React from 'react';
import { MathText } from './MathText';

interface KaTexFormulaProps {
  math: string;
  block?: boolean;
  className?: string;
}

export const KaTexFormula: React.FC<KaTexFormulaProps> = ({ math, block = false, className = '' }) => {
  return <MathText text={math} block={block} className={className} />;
};

export default KaTexFormula;
