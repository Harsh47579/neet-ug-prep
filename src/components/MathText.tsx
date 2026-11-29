'use client';

import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text?: string | null;
  className?: string;
  block?: boolean;
}

// In-memory global cache for rendered KaTeX snippets to maximize performance on mobile/tablet
const katexCache = new Map<string, string>();

function renderKatexCached(math: string, displayMode: boolean): string {
  const cacheKey = `${displayMode ? 'D:' : 'I:'}${math}`;
  const cached = katexCache.get(cacheKey);
  if (cached) return cached;

  try {
    const rendered = katex.renderToString(math, {
      displayMode,
      throwOnError: false,
    });
    // Keep cache bounded
    if (katexCache.size > 1500) katexCache.clear();
    katexCache.set(cacheKey, rendered);
    return rendered;
  } catch {
    const fallback = `<span class="font-mono text-neutral-800 dark:text-neutral-200">${math}</span>`;
    katexCache.set(cacheKey, fallback);
    return fallback;
  }
}

export const MathText: React.FC<MathTextProps> = React.memo(({
  text,
  className = '',
  block = false,
}) => {
  const renderedHtml = useMemo(() => {
    if (!text) return '';
    let str = String(text).trim();

    // If string has no '$' but has common LaTeX commands, wrap in '$' so it renders as math
    const hasLatexCommands = /\\(frac|sqrt|Delta|times|cdot|approx|rightarrow|leftarrow|pm|mu|alpha|beta|gamma|lambda|omega|pi|theta|phi|text|gg|ll|sigma|varepsilon|rho|int|sum|partial|nabla|infty|le|ge|neq|equiv)\b/.test(str);
    if (!str.includes('$') && hasLatexCommands) {
      str = block ? '$$' + str + '$$' : '$' + str + '$';
    }

    // Match $$...$$ (display) or $...$ (inline)
    const regex = /(\$\$[\s\S]*?\$\$|\$[^\$]+?\$)/g;
    const parts = str.split(regex);

    return parts
      .map((part) => {
        if (!part) return '';
        if (part.startsWith('$$') && part.endsWith('$$')) {
          const math = part.slice(2, -2).trim();
          return renderKatexCached(math, true);
        }
        if (part.startsWith('$') && part.endsWith('$')) {
          const math = part.slice(1, -1).trim();
          return renderKatexCached(math, false);
        }

        // Clean HTML entities & Markdown in normal text segments
        return part
          .replace(/&bull;/g, '•')
          .replace(/&rarr;/g, '→')
          .replace(/&Delta;/g, 'Δ')
          .replace(/&mu;/g, 'μ')
          .replace(/&le;/g, '≤')
          .replace(/&ge;/g, '≥')
          .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
          .replace(/\*([^*]+)\*/g, '<em>$1</em>')
          .replace(/\n\n/g, '<span class="block my-2"></span>')
          .replace(/\n/g, '<br />');
      })
      .join('');
  }, [text, block]);

  if (block) {
    return (
      <div
        className={`leading-relaxed break-words ${className}`}
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />
    );
  }

  return (
    <span
      className={`inline break-words ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
});

MathText.displayName = 'MathText';

export default MathText;
