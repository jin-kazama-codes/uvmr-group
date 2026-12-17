import React, { useEffect, useRef } from 'react';
import { Bold, Heading2, Heading3, Italic, List, ListOrdered, Pilcrow } from 'lucide-react';
import { cn } from '../../utils/format';

interface RichTextEditorProps {
  label?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeightClass?: string;
  rows?: number;
  className?: string;
}

/**
 * Lightweight semantic HTML rich-text editor using contentEditable + execCommand.
 * Outputs clean HTML (<h2>, <h3>, <p>, <ul>, <ol>, <strong>, <em>).
 */
export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  label,
  value,
  onChange,
  placeholder = 'Write semantic content here...',
  minHeightClass = 'min-h-[220px]',
  rows,
  className,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-semibold text-[var(--text-primary)]">{label}</label>}
      <div className={cn('rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] overflow-hidden', className)}>
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70">
        <button
          type="button"
          onClick={() => exec('formatBlock', 'h2')}
          title="Heading 2 (H2)"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
        >
          <Heading2 className="w-3.5 h-3.5" /> H2
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'h3')}
          title="Heading 3 (H3)"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
        >
          <Heading3 className="w-3.5 h-3.5" /> H3
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'p')}
          title="Paragraph"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
        >
          <Pilcrow className="w-3.5 h-3.5" /> P
        </button>
        <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" aria-hidden="true" />
        <button
          type="button"
          onClick={() => exec('bold')}
          title="Bold"
          className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec('italic')}
          title="Italic"
          className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec('insertUnorderedList')}
          title="Bullet List"
          className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec('insertOrderedList')}
          title="Numbered List"
          className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        data-placeholder={placeholder}
        style={rows ? { minHeight: `${Math.max(rows * 24, 96)}px` } : undefined}
        className={cn(
          'p-3.5 text-sm text-[var(--text-primary)] focus:outline-none prose prose-sm max-w-none [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2',
          !rows && minHeightClass
        )}
      />
      </div>
    </div>
  );
};
