import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import cpp from 'highlight.js/lib/languages/cpp';
import css from 'highlight.js/lib/languages/css';
import go from 'highlight.js/lib/languages/go';
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import markdown from 'highlight.js/lib/languages/markdown';
import python from 'highlight.js/lib/languages/python';
import rust from 'highlight.js/lib/languages/rust';
import sql from 'highlight.js/lib/languages/sql';
import swift from 'highlight.js/lib/languages/swift';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';

import { LANGUAGES } from '../data/presets';
import type { CodeTheme, LanguageId, TokenLine, TokenSpan } from '../types/card';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('python', python);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('java', java);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('json', json);
hljs.registerLanguage('go', go);
hljs.registerLanguage('rust', rust);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('swift', swift);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('markdown', markdown);

function mapClassToScope(className: string): { scope: string; italic?: boolean; bold?: boolean } {
  const classes = className.split(/\s+/).filter(Boolean);
  let scope = 'text';
  let italic = false;
  let bold = false;

  for (const cls of classes) {
    if (cls === 'hljs-comment' || cls === 'hljs-quote') {
      scope = 'comment';
      italic = true;
    } else if (cls === 'hljs-keyword' || cls === 'hljs-selector-tag' || cls === 'hljs-doctag') {
      scope = 'keyword';
    } else if (cls === 'hljs-string' || cls === 'hljs-addition') {
      scope = 'string';
    } else if (cls === 'hljs-regexp') {
      scope = 'regexp';
    } else if (cls === 'hljs-number') {
      scope = 'number';
    } else if (cls === 'hljs-literal') {
      scope = 'literal';
    } else if (cls === 'hljs-built_in') {
      scope = 'builtIn';
    } else if (cls === 'hljs-type' || cls === 'hljs-class') {
      scope = 'type';
    } else if (cls === 'hljs-function' || cls === 'function_') {
      scope = 'function';
    } else if (cls === 'hljs-title') {
      if (classes.includes('function_')) {
        scope = 'function';
      } else if (classes.includes('class_')) {
        scope = 'classTitle';
      } else {
        scope = 'function';
      }
    } else if (cls === 'hljs-params') {
      scope = 'params';
    } else if (cls === 'hljs-variable' || cls === 'hljs-template-variable') {
      scope = 'variable';
    } else if (cls === 'hljs-attr' || cls === 'hljs-attribute') {
      scope = 'attr';
    } else if (cls === 'hljs-name' || cls === 'hljs-tag') {
      scope = 'tag';
    } else if (cls === 'hljs-selector-class' || cls === 'hljs-selector-id' || cls === 'hljs-selector-pseudo') {
      scope = 'selector';
    } else if (cls === 'hljs-property') {
      scope = 'property';
    } else if (cls === 'hljs-meta') {
      scope = 'meta';
    } else if (cls === 'hljs-operator') {
      scope = 'operator';
    } else if (cls === 'hljs-punctuation') {
      scope = 'punctuation';
    } else if (cls === 'hljs-strong') {
      bold = true;
    } else if (cls === 'hljs-emphasis') {
      italic = true;
    } else if (cls === 'hljs-section') {
      scope = 'function';
      bold = true;
    } else if (cls === 'hljs-bullet' || cls === 'hljs-code') {
      scope = 'string';
    }
  }

  return { scope, italic, bold };
}

export function resolveScopeColor(scope: string, theme: CodeTheme): string {
  if (scope === 'text' || !(scope in theme.tokens)) {
    return theme.text;
  }
  return theme.tokens[scope as keyof CodeTheme['tokens']];
}

export function tokenizeCode(code: string, language: LanguageId): TokenLine[] {
  const normalized = code.replace(/\r\n/g, '\n');
  if (!normalized) {
    return [[{ text: '', scope: 'text' }]];
  }

  const langOpt = LANGUAGES.find((l) => l.id === language);
  const hljsId = langOpt?.hljsId ?? 'javascript';

  let highlightedHtml = '';
  try {
    highlightedHtml = hljs.highlight(normalized, { language: hljsId, ignoreIllegals: true }).value;
  } catch {
    return normalized.split('\n').map((line) => [{ text: line, scope: 'text' }]);
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(`<code>${highlightedHtml}</code>`, 'text/html');
  const root = doc.body.firstElementChild;

  if (!root) {
    return normalized.split('\n').map((line) => [{ text: line, scope: 'text' }]);
  }

  const lines: TokenLine[] = [[]];

  function pushText(text: string, style: { scope: string; italic?: boolean; bold?: boolean }) {
    const parts = text.split('\n');
    parts.forEach((part, idx) => {
      if (idx > 0) {
        lines.push([]);
      }
      if (part.length > 0) {
        const span: TokenSpan = {
          text: part,
          scope: style.scope,
          italic: style.italic,
          bold: style.bold,
        };
        lines[lines.length - 1].push(span);
      }
    });
  }

  function walk(node: Node, inherited: { scope: string; italic?: boolean; bold?: boolean }) {
    if (node.nodeType === Node.TEXT_NODE) {
      pushText(node.textContent ?? '', inherited);
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const own = el.className ? mapClassToScope(el.className) : { scope: 'text' };
      const merged = {
        scope: own.scope !== 'text' ? own.scope : inherited.scope,
        italic: own.italic || inherited.italic,
        bold: own.bold || inherited.bold,
      };
      for (const child of Array.from(el.childNodes)) {
        walk(child, merged);
      }
    }
  }

  for (const child of Array.from(root.childNodes)) {
    walk(child, { scope: 'text' });
  }

  return lines;
}

export function parseHighlightedLines(input: string): Set<number> {
  const result = new Set<number>();
  if (!input.trim()) return result;

  const segments = input.split(/[,，\s]+/).filter(Boolean);
  for (const seg of segments) {
    const rangeMatch = seg.match(/^(\d+)-(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      const min = Math.min(start, end);
      const max = Math.min(Math.max(start, end), min + 500);
      for (let i = min; i <= max; i++) {
        if (i > 0) result.add(i);
      }
    } else if (/^\d+$/.test(seg)) {
      const num = Number(seg);
      if (num > 0) result.add(num);
    }
  }
  return result;
}

export function formatHighlightedLines(lines: Set<number>): string {
  const sorted = Array.from(lines).filter((n) => n > 0).sort((a, b) => a - b);
  if (sorted.length === 0) return '';

  const parts: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
    } else {
      parts.push(start === prev ? `${start}` : `${start}-${prev}`);
      start = sorted[i];
      prev = sorted[i];
    }
  }
  parts.push(start === prev ? `${start}` : `${start}-${prev}`);
  return parts.join(', ');
}

export function dedentCode(code: string): string {
  const normalized = code.replace(/\t/g, '  ').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');

  // Trim leading and trailing blank lines
  while (lines.length > 1 && lines[0].trim() === '') lines.shift();
  while (lines.length > 1 && lines[lines.length - 1].trim() === '') lines.pop();

  const nonEmptyIndents = lines
    .filter((l) => l.trim().length > 0)
    .map((l) => l.match(/^ */)?.[0].length ?? 0);

  const minIndent = nonEmptyIndents.length > 0 ? Math.min(...nonEmptyIndents) : 0;
  if (minIndent === 0) return lines.join('\n');

  return lines.map((l) => (l.length >= minIndent ? l.slice(minIndent) : l)).join('\n');
}
