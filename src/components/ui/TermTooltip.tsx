import React, { useEffect, useId, useRef, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { getGlossaryEntry } from '../../utils/featureUnlock';

export interface TermTooltipProps {
  termId: string;
  label?: string;
  className?: string;
}

export const TermTooltip: React.FC<TermTooltipProps> = ({
  termId,
  label,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const popoverId = useId();
  const entry = getGlossaryEntry(termId);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  if (!entry) return null;

  return (
    <span ref={rootRef} className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        aria-label={`Giải thích thuật ngữ ${entry.term}`}
        title={`Giải thích: ${entry.term}`}
        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-800/90 hover:bg-amber-500/20 border border-slate-700 hover:border-amber-400/60 text-slate-300 hover:text-amber-300 transition-colors cursor-pointer shrink-0"
      >
        {label ? <span className="text-caption font-bold">{label}</span> : <HelpCircle className="w-3.5 h-3.5" />}
      </button>

      {open && (
        <div
          id={popoverId}
          role="dialog"
          aria-label={`Thuật ngữ ${entry.term}`}
          onClick={(e) => e.stopPropagation()}
          className="fixed sm:absolute left-4 right-4 sm:left-0 sm:right-auto bottom-20 sm:bottom-auto sm:top-full sm:mt-2 z-[75] w-auto sm:w-72 rounded-xl border border-amber-500/40 bg-slate-950/98 p-3.5 shadow-2xl text-left backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div className="text-body font-serif font-bold text-amber-300">{entry.term}</div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng chú thích"
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-caption text-slate-200 leading-relaxed">{entry.description}</p>
          {entry.relatedFeature && (
            <div className="mt-2 pt-2 border-t border-slate-800 text-caption text-amber-300/90">
              Liên quan: {entry.relatedFeature}
            </div>
          )}
        </div>
      )}
    </span>
  );
};
