import { useState, type ReactNode } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { CodeLanguage } from '../types/knowledge';

interface CodeBlockProps {
  title: string;
  language: CodeLanguage;
  code: string;
  explanation?: string;
}

const LANGUAGE_EXTENSIONS: Record<CodeLanguage, string> = {
  sql: 'sql',
  yaml: 'yaml',
  bash: 'sh',
  powershell: 'ps1',
  python: 'py',
  java: 'java',
  json: 'json',
  properties: 'properties',
  dockerfile: 'dockerfile',
  hcl: 'tf',
  promql: 'promql',
  ini: 'ini',
  text: 'txt',
};

function buildDownloadFilename(title: string, language: CodeLanguage): string {
  const fileMatch = title.match(/([A-Za-z0-9_.-]+\.[A-Za-z0-9]{1,10})\b/);
  if (fileMatch) return fileMatch[1];
  if (language === 'dockerfile') return 'Dockerfile';
  const slug = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 42);
  const ext = LANGUAGE_EXTENSIONS[language] || 'txt';
  return `${slug || 'exemplo'}.${ext}`;
}

const LANGUAGE_LABELS: Record<CodeLanguage, string> = {
  sql: 'SQL',
  yaml: 'YAML',
  bash: 'Bash',
  powershell: 'PowerShell',
  python: 'Python',
  java: 'Java',
  json: 'JSON',
  properties: 'Properties',
  dockerfile: 'Dockerfile',
  hcl: 'HCL / Terraform',
  promql: 'PromQL',
  ini: 'INI / Config',
  text: 'Texto',
};

const KEYWORDS_BY_LANG: Partial<Record<CodeLanguage, Set<string>>> = {
  sql: new Set([
    'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'ON', 'AS', 'GROUP', 'BY',
    'ORDER', 'HAVING', 'LIMIT', 'OFFSET', 'CREATE', 'TABLE', 'VIEW', 'MATERIALIZED', 'REPLACE',
    'INDEX', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'MERGE', 'USING', 'WHEN',
    'MATCHED', 'THEN', 'NOT', 'AND', 'OR', 'IN', 'EXISTS', 'NULL', 'IS', 'CASE', 'END', 'ELSE',
    'WITH', 'RECURSIVE', 'UNION', 'ALL', 'EXCEPT', 'OVER', 'PARTITION', 'ROWS', 'BETWEEN',
    'UNBOUNDED', 'PRECEDING', 'CURRENT', 'ROW', 'START', 'TRANSACTION', 'COMMIT', 'ROLLBACK',
    'SAVEPOINT', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'CONSTRAINT', 'CHECK', 'UNIQUE',
    'DEFAULT', 'GRANT', 'REVOKE', 'ROLE', 'USER', 'ALTER', 'ENABLE', 'POLICY', 'FOR', 'DESC',
    'ASC', 'DISTINCT', 'FILTER', 'WITHIN', 'QUALIFY', 'EXPLAIN', 'ANALYZE', 'OPTIMIZE',
    'ZORDER', 'CLUSTER', 'TBLPROPERTIES', 'PARTITIONED', 'STORED', 'BEGIN', 'REQUIRE', 'SSL',
    'GENERATED', 'ALWAYS', 'IDENTITY', 'CASCADE', 'RESTRICT', 'CONSISTENCY', 'COUNT', 'SUM',
    'AVG', 'MIN', 'MAX', 'ROUND', 'COALESCE', 'NULLIF', 'LAG', 'DENSE_RANK', 'ROW_NUMBER',
  ]),
  python: new Set([
    'import', 'from', 'as', 'def', 'async', 'await', 'class', 'return', 'if', 'elif', 'else',
    'for', 'in', 'while', 'try', 'except', 'raise', 'with', 'None', 'True', 'False', 'and',
    'or', 'not', 'is', 'lambda', 'pass', 'continue', 'break', 'yield', 'self', 'cls',
  ]),
  java: new Set([
    'package', 'import', 'public', 'private', 'protected', 'class', 'interface', 'record',
    'final', 'static', 'void', 'return', 'if', 'else', 'for', 'while', 'try', 'catch',
    'throw', 'new', 'this', 'true', 'false', 'null', 'extends', 'implements', 'continue',
  ]),
  bash: new Set([
    'if', 'then', 'fi', 'else', 'for', 'do', 'done', 'set', 'readonly', 'trap', 'exit',
    'sudo', 'export', 'local', 'return', 'echo', 'printf', 'awk', 'grep', 'cat', 'tee',
  ]),
  powershell: new Set([
    'param', 'function', 'if', 'elseif', 'else', 'foreach', 'for', 'while', 'try', 'catch',
    'finally', 'return', 'throw', 'Write-Output', 'Write-Error', 'Write-Warning', 'Where-Object',
    'ForEach-Object', 'Select-Object', 'Sort-Object', 'Format-Table', 'Select-String',
  ]),
  dockerfile: new Set([
    'FROM', 'AS', 'WORKDIR', 'RUN', 'COPY', 'ADD', 'ENV', 'ARG', 'USER', 'EXPOSE', 'CMD',
    'ENTRYPOINT', 'HEALTHCHECK', 'LABEL',
  ]),
  hcl: new Set([
    'terraform', 'required_providers', 'backend', 'provider', 'resource', 'data', 'variable',
    'output', 'module', 'locals', 'true', 'false',
  ]),
};

function tokenizeLine(line: string, language: CodeLanguage): ReactNode[] {
  // Handle full-line or trailing comments quickly and cleanly
  const commentPrefix =
    language === 'sql'
      ? '--'
      : language === 'java'
      ? '//'
      : language === 'bash' ||
        language === 'powershell' ||
        language === 'python' ||
        language === 'yaml' ||
        language === 'properties' ||
        language === 'dockerfile' ||
        language === 'hcl' ||
        language === 'promql' ||
        language === 'ini' ||
        language === 'text'
      ? '#'
      : null;

  let codePart = line;
  let commentPart = '';

  if (commentPrefix) {
    // Find comment outside single/double quotes
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === "'" && !inDouble && line[i - 1] !== '\\') inSingle = !inSingle;
      else if (ch === '"' && !inSingle && line[i - 1] !== '\\') inDouble = !inDouble;
      else if (!inSingle && !inDouble && line.startsWith(commentPrefix, i)) {
        codePart = line.slice(0, i);
        commentPart = line.slice(i);
        break;
      }
    }
  }

  const tokens: ReactNode[] = [];
  const keywords = KEYWORDS_BY_LANG[language];
  const regex = /("(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(codePart)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(codePart.slice(lastIndex, match.index));
    }
    const word = match[0];
    if (word.startsWith('"') || word.startsWith("'")) {
      if (language === 'json' && codePart.slice(match.index + word.length).trimStart().startsWith(':')) {
        tokens.push(
          <span key={`k-${keyIdx++}`} className="text-sky-300">
            {word}
          </span>
        );
      } else {
        tokens.push(
          <span key={`s-${keyIdx++}`} className="text-emerald-300">
            {word}
          </span>
        );
      }
    } else if (/^\d/.test(word)) {
      tokens.push(
        <span key={`n-${keyIdx++}`} className="text-amber-300">
          {word}
        </span>
      );
    } else if (
      keywords &&
      (keywords.has(word) || (language === 'sql' && keywords.has(word.toUpperCase())))
    ) {
      tokens.push(
        <span key={`kw-${keyIdx++}`} className="font-medium text-sky-400">
          {word}
        </span>
      );
    } else if (language === 'yaml' && codePart.slice(match.index + word.length).startsWith(':')) {
      tokens.push(
        <span key={`yk-${keyIdx++}`} className="text-sky-300">
          {word}
        </span>
      );
    } else {
      tokens.push(word);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < codePart.length) {
    tokens.push(codePart.slice(lastIndex));
  }

  if (commentPart) {
    tokens.push(
      <span key="c-end" className="italic text-slate-400">
        {commentPart}
      </span>
    );
  }

  return tokens.length > 0 ? tokens : [' '];
}

export function CodeBlock({ title, language, code, explanation }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const lines = code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const filename = buildDownloadFilename(title, language);
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex min-w-0 items-center gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">
            {LANGUAGE_LABELS[language] || language}
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
            {title}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            aria-label="Descarregar ficheiro de código"
          >
            {downloaded ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Guardado</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Descarregar</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            aria-label="Copiar código"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copiar</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-slate-950 p-4 text-[13px] leading-6 text-slate-100">
        <pre className="font-mono">
          <code>
            {lines.map((line, idx) => (
              <div key={idx} className="table-row">
                <span className="table-cell select-none pr-4 text-right text-xs text-slate-600 tabular-nums">
                  {idx + 1}
                </span>
                <span className="table-cell whitespace-pre">
                  {tokenizeLine(line, language)}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>

      {explanation && (
        <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
          {explanation}
        </div>
      )}
    </div>
  );
}
