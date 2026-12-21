import React, { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link2,
  List,
  ListOrdered,
  Palette,
  Pilcrow,
  RemoveFormatting,
  Strikethrough,
  Table,
  Underline,
  Unlink,
} from 'lucide-react';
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
 * Semantic HTML rich-text editor using contentEditable + execCommand.
 * Supports headings (H2, H3, P), formatting, alignment, lists, links, tables, text & background colors.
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
  const savedRangeRef = useRef<Range | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://');
  const [tableOpen, setTableOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [textColor, setTextColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#fef08a');

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const syncHtml = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    syncHtml();
  };

  const handleInsertLink = (e: React.FormEvent) => {
    e.preventDefault();
    const url = linkUrl.trim();
    if (!url) return;
    editorRef.current?.focus();
    restoreSelection();
    const sel = window.getSelection();
    if (sel && sel.isCollapsed) {
      const aHtml = `<a href="${url.replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer">${url}</a>`;
      document.execCommand('insertHTML', false, aHtml);
    } else {
      document.execCommand('createLink', false, url);
    }
    syncHtml();
    setLinkOpen(false);
    setLinkUrl('https://');
  };

  const handleInsertTable = (e: React.FormEvent) => {
    e.preventDefault();
    const rCount = Math.max(1, Math.min(12, tableRows));
    const cCount = Math.max(1, Math.min(8, tableCols));
    const headerCells = Array.from({ length: cCount }, (_, i) => `<th>Header ${i + 1}</th>`).join('');
    const bodyRows = Array.from({ length: Math.max(1, rCount - 1) }, () => {
      const cells = Array.from({ length: cCount }, () => '<td>Data</td>').join('');
      return `<tr>${cells}</tr>`;
    }).join('');
    const tableHtml = `<table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table><p><br/></p>`;
    editorRef.current?.focus();
    restoreSelection();
    document.execCommand('insertHTML', false, tableHtml);
    syncHtml();
    setTableOpen(false);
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
            onClick={() => exec('underline')}
            title="Underline"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
          >
            <Underline className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec('strikeThrough')}
            title="Strikethrough"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
          >
            <Strikethrough className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" aria-hidden="true" />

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

          <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" aria-hidden="true" />

          <button
            type="button"
            onClick={() => exec('justifyLeft')}
            title="Align Left"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec('justifyCenter')}
            title="Align Center"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec('justifyRight')}
            title="Align Right"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" aria-hidden="true" />

          {/* Text Color */}
          <label
            title="Text Color"
            className="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-card)] cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5" />
            <input
              type="color"
              aria-label="Text color"
              value={textColor}
              onMouseDown={saveSelection}
              onChange={(e) => {
                setTextColor(e.target.value);
                restoreSelection();
                exec('foreColor', e.target.value);
              }}
              className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
            />
          </label>

          {/* Background Highlight Color */}
          <label
            title="Background Highlight Color"
            className="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-card)] cursor-pointer"
          >
            <Highlighter className="w-3.5 h-3.5" />
            <input
              type="color"
              aria-label="Background color"
              value={bgColor}
              onMouseDown={saveSelection}
              onChange={(e) => {
                setBgColor(e.target.value);
                restoreSelection();
                exec('hiliteColor', e.target.value);
              }}
              className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
            />
          </label>

          <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" aria-hidden="true" />

          {/* Link & Unlink */}
          <button
            type="button"
            onMouseDown={saveSelection}
            onClick={() => {
              setTableOpen(false);
              setLinkOpen((v) => !v);
            }}
            title="Insert Link"
            className={cn(
              'inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold hover:bg-[var(--bg-card)]',
              linkOpen ? 'bg-[var(--bg-card)] text-[var(--accent-crimson)]' : 'text-[var(--text-secondary)]'
            )}
          >
            <Link2 className="w-3.5 h-3.5" /> Link
          </button>
          <button
            type="button"
            onClick={() => exec('unlink')}
            title="Remove Link"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
          >
            <Unlink className="w-3.5 h-3.5" />
          </button>

          {/* Insert Table */}
          <button
            type="button"
            onMouseDown={saveSelection}
            onClick={() => {
              setLinkOpen(false);
              setTableOpen((v) => !v);
            }}
            title="Insert Table"
            className={cn(
              'inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold hover:bg-[var(--bg-card)]',
              tableOpen ? 'bg-[var(--bg-card)] text-[var(--accent-crimson)]' : 'text-[var(--text-secondary)]'
            )}
          >
            <Table className="w-3.5 h-3.5" /> Table
          </button>

          <button
            type="button"
            onClick={() => exec('removeFormat')}
            title="Clear Formatting"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
          >
            <RemoveFormatting className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Inline Link Popover Bar */}
        {linkOpen && (
          <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]">
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              className="uvmr-input !min-h-[32px] !py-1 text-xs flex-1 min-w-[200px]"
            />
            <button
              type="button"
              onClick={handleInsertLink}
              className="px-3 py-1.5 rounded-lg bg-[var(--accent-crimson)] text-white text-xs font-semibold"
            >
              Insert Link
            </button>
            <button
              type="button"
              onClick={() => setLinkOpen(false)}
              className="px-2.5 py-1.5 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Inline Table Popover Bar */}
        {tableOpen && (
          <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--text-muted)] font-semibold">Rows:</span>
              <input
                type="number"
                min={1}
                max={12}
                value={tableRows}
                onChange={(e) => setTableRows(Number(e.target.value))}
                className="uvmr-input !w-16 !min-h-[32px] !py-1 text-xs"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[var(--text-muted)] font-semibold">Cols:</span>
              <input
                type="number"
                min={1}
                max={8}
                value={tableCols}
                onChange={(e) => setTableCols(Number(e.target.value))}
                className="uvmr-input !w-16 !min-h-[32px] !py-1 text-xs"
              />
            </label>
            <button
              type="button"
              onClick={handleInsertTable}
              className="px-3 py-1.5 rounded-lg bg-[var(--accent-crimson)] text-white text-xs font-semibold"
            >
              Insert Table
            </button>
            <button
              type="button"
              onClick={() => setTableOpen(false)}
              className="px-2.5 py-1.5 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>
          </div>
        )}

        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={syncHtml}
          data-placeholder={placeholder}
          style={rows ? { minHeight: `${Math.max(rows * 24, 96)}px` } : undefined}
          className={cn(
            'p-3.5 text-sm text-[var(--text-primary)] focus:outline-none prose prose-sm max-w-none [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_a]:text-[var(--accent-crimson)] [&_a]:underline [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:p-2 [&_th]:border [&_th]:border-[var(--border-strong)] [&_th]:bg-[var(--bg-subtle)] [&_th]:text-left [&_td]:p-2 [&_td]:border [&_td]:border-[var(--border-subtle)]',
            !rows && minHeightClass
          )}
        />
      </div>
    </div>
  );
};
