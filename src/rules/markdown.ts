// Minimal Markdown → HTML renderer for the UX Book viewer.
// Supports: headings (### / ####), paragraphs, bullet lists, ordered lists,
// pandoc-style tables (--- frame), bold/italic, inline code, line breaks,
// blockquotes, and the highlight-text artifact pandoc emits as `{.mark}`.

type Token =
  | { kind: 'h'; level: number; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'p'; text: string }
  | { kind: 'table'; rows: string[][]; header: string[] }
  | { kind: 'hr' }
  | { kind: 'blockquote'; text: string };

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function inline(s: string): string {
  let out = escapeHtml(s);

  // Strip pandoc image references entirely (we don't ship the images).
  out = out.replace(/!\[[^\]]*\]\([^)]*\)(\{[^}]*\})?/g, '');

  // Pandoc `{.mark}` → highlighted span.
  out = out.replace(/\[([^\]]+)\]\{\.mark\}/g, '<mark>$1</mark>');

  // Links — pandoc keeps `[text](#anchor)`.
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  // Inline code.
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Bold (prefer ** over __).
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/__([^_]+)__/g, '<strong>$1</strong>');

  // Italic.
  out = out.replace(/(^|\W)\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');

  // Manual line-break "\".
  out = out.replace(/\\$/gm, '<br/>');
  out = out.replace(/&lt;br\/?&gt;/g, '<br/>');

  return out;
}

function parsePandocTable(lines: string[], start: number): { rows: string[][]; header: string[]; consumed: number } | null {
  // Pandoc emits "simple" tables as:
  //   -----------------
  //   **Hdr1**  **Hdr2**
  //   ---- ---- ---- ----
  //   v1   v2
  //   -----------------
  // Lines often have leading indentation, so we strip it before checking.
  const dashRe = /^\s*-{3,}(\s+-{3,})*\s*$/;
  if (!dashRe.test(lines[start])) return null;

  let i = start + 1;
  if (i >= lines.length) return null;

  // Header line.
  const headerRaw = lines[i].trim();
  if (!headerRaw) return null;
  i++;

  // Optional column separator (dashes again).
  if (i < lines.length && dashRe.test(lines[i])) i++;

  // Data rows until terminating dash line or blank line gap.
  const dataRows: string[] = [];
  while (i < lines.length) {
    const ln = lines[i];
    if (dashRe.test(ln)) {
      i++;
      break;
    }
    if (ln.trim() === '') {
      // a blank may be inside a multi-line cell — peek next line
      if (i + 1 < lines.length && dashRe.test(lines[i + 1])) {
        i++;
        continue;
      }
    }
    dataRows.push(ln);
    i++;
  }

  // Split on 2+ spaces.
  const splitRow = (raw: string): string[] => raw.split(/\s{2,}/).map((c) => c.trim()).filter(Boolean);

  const header = splitRow(headerRaw);
  const rows: string[][] = [];
  // Merge wrapped continuation lines (pandoc wraps long cells).
  const merged: string[] = [];
  for (const r of dataRows) {
    if (!r.trim()) {
      merged.push('');
      continue;
    }
    if (merged.length > 0 && /^\s{2,}\S/.test(r) && merged[merged.length - 1] !== '') {
      merged[merged.length - 1] += ' ' + r.trim();
    } else {
      merged.push(r);
    }
  }
  for (const r of merged) {
    if (!r.trim()) continue;
    const cells = splitRow(r);
    if (cells.length === 0) continue;
    while (cells.length < header.length) cells.push('');
    rows.push(cells.slice(0, header.length));
  }

  if (header.length === 0 || rows.length === 0) return null;
  return { rows, header, consumed: i - start };
}

function tokenize(md: string): Token[] {
  const lines = md.split(/\r?\n/);
  const tokens: Token[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line.
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Pandoc table? (must be checked before HR — a long dash-only line that opens a
    // table looks identical to an HR without context).
    if (/^\s*-{3,}/.test(line)) {
      const table = parsePandocTable(lines, i);
      if (table) {
        tokens.push({ kind: 'table', rows: table.rows, header: table.header });
        i += table.consumed;
        continue;
      }
    }

    // Horizontal rule.
    if (/^-{3,}\s*$/.test(line.trim()) && (i + 1 >= lines.length || lines[i + 1].trim() === '')) {
      tokens.push({ kind: 'hr' });
      i++;
      continue;
    }

    // Heading.
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      tokens.push({ kind: 'h', level: h[1].length, text: h[2].trim() });
      i++;
      continue;
    }

    // Blockquote.
    if (/^>\s?/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      tokens.push({ kind: 'blockquote', text: buf.join(' ') });
      continue;
    }

    // Unordered list.
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length) {
        const m = /^[-*]\s+(.*)$/.exec(lines[i]);
        if (m) {
          let text = m[1];
          let j = i + 1;
          while (j < lines.length && /^\s{2,}\S/.test(lines[j])) {
            text += ' ' + lines[j].trim();
            j++;
          }
          items.push(text);
          i = j;
        } else if (lines[i].trim() === '') {
          // Blank line continues list block only if next line is also a bullet.
          if (i + 1 < lines.length && /^[-*]\s+/.test(lines[i + 1])) {
            i++;
            continue;
          }
          break;
        } else {
          break;
        }
      }
      tokens.push({ kind: 'ul', items });
      continue;
    }

    // Ordered list.
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length) {
        const m = /^\d+\.\s+(.*)$/.exec(lines[i]);
        if (m) {
          items.push(m[1]);
          i++;
        } else if (lines[i].trim() === '') {
          if (i + 1 < lines.length && /^\d+\.\s+/.test(lines[i + 1])) {
            i++;
            continue;
          }
          break;
        } else {
          break;
        }
      }
      tokens.push({ kind: 'ol', items });
      continue;
    }

    // Paragraph (collect until blank line).
    const buf: string[] = [line];
    i++;
    while (i < lines.length && lines[i].trim() !== '' && !/^[#>\-*]/.test(lines[i]) && !/^\d+\.\s/.test(lines[i]) && !/^-{3,}\s/.test(lines[i])) {
      buf.push(lines[i]);
      i++;
    }
    tokens.push({ kind: 'p', text: buf.join(' ') });
  }

  return tokens;
}

export function renderMarkdown(md: string): string {
  const tokens = tokenize(md);
  const out: string[] = [];

  for (const t of tokens) {
    if (t.kind === 'h') {
      const level = Math.min(Math.max(t.level, 3), 5);
      out.push(`<h${level}>${inline(t.text)}</h${level}>`);
    } else if (t.kind === 'p') {
      out.push(`<p>${inline(t.text)}</p>`);
    } else if (t.kind === 'ul') {
      out.push('<ul>' + t.items.map((it) => `<li>${inline(it)}</li>`).join('') + '</ul>');
    } else if (t.kind === 'ol') {
      out.push('<ol>' + t.items.map((it) => `<li>${inline(it)}</li>`).join('') + '</ol>');
    } else if (t.kind === 'table') {
      out.push(
        '<div class="uxbook-table-wrap"><table class="uxbook-table">' +
          '<thead><tr>' + t.header.map((h) => `<th>${inline(h)}</th>`).join('') + '</tr></thead>' +
          '<tbody>' + t.rows.map((row) => '<tr>' + row.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') + '</tbody>' +
        '</table></div>'
      );
    } else if (t.kind === 'hr') {
      out.push('<hr />');
    } else if (t.kind === 'blockquote') {
      out.push(`<blockquote>${inline(t.text)}</blockquote>`);
    }
  }

  return out.join('\n');
}
