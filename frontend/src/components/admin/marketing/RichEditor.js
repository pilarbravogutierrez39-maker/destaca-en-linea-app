import { useRef, useEffect } from 'react';
import { Bold, Italic, Underline, Heading2, Pilcrow, List, ListOrdered, Link2, RemoveFormatting, UserRound } from 'lucide-react';

const TOOLS = [
  { id: 'bold', cmd: 'bold', icon: Bold, label: 'Negrita' },
  { id: 'italic', cmd: 'italic', icon: Italic, label: 'Cursiva' },
  { id: 'underline', cmd: 'underline', icon: Underline, label: 'Subrayado' },
  { id: 'h2', cmd: 'formatBlock', arg: 'h2', icon: Heading2, label: 'Subtítulo' },
  { id: 'p', cmd: 'formatBlock', arg: 'p', icon: Pilcrow, label: 'Párrafo' },
  { id: 'ul', cmd: 'insertUnorderedList', icon: List, label: 'Lista' },
  { id: 'ol', cmd: 'insertOrderedList', icon: ListOrdered, label: 'Lista numerada' },
  { id: 'link', cmd: 'createLink', icon: Link2, label: 'Enlace' },
  { id: 'clear', cmd: 'removeFormat', icon: RemoveFormatting, label: 'Quitar formato' },
];

export const RichEditor = ({ value, onChange, testId }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value || '';
  }, [value]);

  const emit = () => onChange(ref.current.innerHTML);

  const run = (tool) => {
    ref.current.focus();
    if (tool.cmd === 'createLink') {
      const url = window.prompt('Dirección del enlace (https://...)');
      if (!url) return;
      document.execCommand('createLink', false, url);
    } else {
      document.execCommand(tool.cmd, false, tool.arg);
    }
    emit();
  };

  const insertName = () => {
    ref.current.focus();
    document.execCommand('insertText', false, '{{nombre}}');
    emit();
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800 overflow-hidden focus-within:border-violet-500 transition-colors">
      <div className="flex flex-wrap gap-1 p-2 border-b border-slate-700 bg-slate-900/60">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            title={t.label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => run(t)}
            className="p-2 rounded-lg text-slate-300 hover:bg-violet-600/30 hover:text-white transition-colors"
            data-testid={`editor-tool-${t.id}`}
          >
            <t.icon size={15} />
          </button>
        ))}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={insertName}
          className="ml-auto flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-violet-300 hover:bg-violet-600/30 hover:text-white transition-colors"
          data-testid="editor-insert-name"
        >
          <UserRound size={13} />Insertar nombre
        </button>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        onBlur={emit}
        className="min-h-[220px] p-4 text-base sm:text-sm text-slate-100 focus:outline-none prose prose-invert prose-sm max-w-none [&_a]:text-violet-300"
        data-testid={testId}
      />
    </div>
  );
};
