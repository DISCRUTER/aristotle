import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  title?: string;
  description?: string;
  compact?: boolean;
}

const PYTHON_KEYWORDS = new Set([
  'def', 'return', 'for', 'in', 'while', 'if', 'elif', 'else', 'and', 'or', 'not',
  'import', 'from', 'as', 'class', 'None', 'True', 'False', 'continue', 'break',
  'pass', 'is', 'lambda', 'nonlocal', 'global', 'with', 'try', 'except', 'raise',
  'yield', 'assert',
]);

const PYTHON_BUILTINS = new Set([
  'len', 'range', 'enumerate', 'dict', 'list', 'set', 'tuple', 'int', 'str', 'float',
  'bool', 'max', 'min', 'sum', 'abs', 'sorted', 'ord', 'chr', 'zip', 'map', 'filter',
  'any', 'all', 'divmod', 'isinstance', 'print',
]);

const TOKEN_REGEX = /(#.*$)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)/gm;

function renderHighlightedLine(line: string, lineIdx: number) {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const [full, comment, str, num, ident] = match;
    if (comment) {
      parts.push(<span key={`${lineIdx}-${match.index}`} className="py-com">{comment}</span>);
    } else if (str) {
      parts.push(<span key={`${lineIdx}-${match.index}`} className="py-str">{str}</span>);
    } else if (num) {
      parts.push(<span key={`${lineIdx}-${match.index}`} className="py-num">{num}</span>);
    } else if (ident) {
      const nextChar = line[match.index + ident.length];
      if (PYTHON_KEYWORDS.has(ident)) {
        parts.push(<span key={`${lineIdx}-${match.index}`} className="py-kw">{ident}</span>);
      } else if (PYTHON_BUILTINS.has(ident)) {
        parts.push(<span key={`${lineIdx}-${match.index}`} className="py-bi">{ident}</span>);
      } else if (nextChar === '(') {
        parts.push(<span key={`${lineIdx}-${match.index}`} className="py-fn">{ident}</span>);
      } else {
        parts.push(full);
      }
    }
    lastIndex = match.index + full.length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts;
}

export function CodeBlock({ code, title, description, compact = false }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback
    }
  };

  const lines = code.split('\n');

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-100/80 px-3.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              py
            </span>
            {title && (
              <span className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
                {title}
              </span>
            )}
          </div>
          {description && !compact && (
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="ml-3 flex shrink-0 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          title="Copy Python code"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className={`overflow-x-auto font-mono leading-relaxed text-zinc-800 dark:text-zinc-200 ${compact ? 'p-3 text-xs' : 'p-4 text-[13px]'}`}>
        <code>
          {lines.map((line, i) => (
            <div key={i} className="flex">
              <span className="mr-4 w-5 shrink-0 select-none text-right text-zinc-400 dark:text-zinc-600">
                {i + 1}
              </span>
              <span className="whitespace-pre">{renderHighlightedLine(line, i)}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
