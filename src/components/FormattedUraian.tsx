import React from 'react';

export function formatNip(raw?: string): string {
  const val = (raw || '').trim();
  if (!val) return 'NIP. -';
  if (/^nip/i.test(val)) return val;
  return `NIP. ${val}`;
}

function renderInlineWithUrls(text: string): React.ReactNode {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <span key={i} className="underline text-blue-800 break-all">
        {part}
      </span>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

interface FormattedUraianProps {
  text?: string;
  className?: string;
  emptyText?: string;
}

export const FormattedUraian: React.FC<FormattedUraianProps> = ({
  text,
  className = '',
  emptyText = '-',
}) => {
  const normalized = (text || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return <div className={`text-slate-500 ${className}`}>{emptyText}</div>;
  }

  const lines = normalized.split('\n');

  return (
    <div className={`space-y-1 text-[12pt] leading-[1.5] ${className}`}>
      {lines.map((rawLine, idx) => {
        if (!rawLine.trim()) {
          return <div key={idx} className="h-2" />;
        }

        const leadingSpaces = rawLine.match(/^(\s*)/)?.[1].length || 0;
        const trimmed = rawLine.trim();
        const isIndented = leadingSpaces >= 2;

        // Numbered item: e.g. "1. ..." or "1) ..."
        const numMatch = trimmed.match(/^(\d+)[\.\)]\s+(.*)$/);
        if (numMatch) {
          const [, num, body] = numMatch;
          return (
            <div
              key={idx}
              className={`pdf-break-item flex items-start gap-2 ${isIndented ? 'pl-7' : ''}`}
            >
              <span className="min-w-[1.8rem] shrink-0 tabular-nums leading-[1.5]">
                {num}.
              </span>
              <div className="flex-1 text-justify leading-[1.5]">
                {renderInlineWithUrls(body)}
              </div>
            </div>
          );
        }

        // Lettered item: e.g. "a. ..." or "b) ..."
        const alphaMatch = trimmed.match(/^([a-z])[\.\)]\s+(.*)$/);
        if (alphaMatch) {
          const [, letter, body] = alphaMatch;
          return (
            <div
              key={idx}
              className={`pdf-break-item flex items-start gap-2 ${isIndented ? 'pl-7' : 'pl-2'}`}
            >
              <span className="min-w-[1.5rem] shrink-0 leading-[1.5]">{letter}.</span>
              <div className="flex-1 text-justify leading-[1.5]">
                {renderInlineWithUrls(body)}
              </div>
            </div>
          );
        }

        // Bullet item: "-", "*", "•", "●", "○"
        const bulletMatch = trimmed.match(/^([-*•●○])\s+(.*)$/);
        if (bulletMatch) {
          const [, rawSym, body] = bulletMatch;
          const useHollow = isIndented || rawSym === '○';
          return (
            <div
              key={idx}
              className={`pdf-break-item flex items-start gap-2 ${isIndented ? 'pl-7' : 'pl-2'}`}
            >
              <span
                aria-hidden="true"
                className="w-4 shrink-0 text-[10pt] leading-[1.5] text-black select-none"
              >
                {useHollow ? '○' : '●'}
              </span>
              <div className="flex-1 text-justify leading-[1.5]">
                {renderInlineWithUrls(body)}
              </div>
            </div>
          );
        }

        // Plain paragraph
        return (
          <p key={idx} className="pdf-break-item text-justify leading-[1.5]">
            {renderInlineWithUrls(trimmed)}
          </p>
        );
      })}
    </div>
  );
};
