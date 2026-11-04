/** Format display whitespace without rounding numbers, reordering keys or changing strings. */
export function prettyReplyJson(raw: string): string | null {
  if (raw.length > 100_000) return null;
  try { JSON.parse(raw); } catch { return null; }
  const tokens = raw.match(/"(?:\\.|[^"\\])*"|[{}[\],:]|[^\s{}[\],:]+/g) || [];
  const output: string[] = [];
  let depth = 0;
  const newline = () => output.push('\n', '  '.repeat(depth));
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token === '{' || token === '[') {
      output.push(token);
      if (tokens[i + 1] === '}' || tokens[i + 1] === ']') output.push(tokens[++i]);
      else {
        if (++depth > 40) return null;
        newline();
      }
    } else if (token === '}' || token === ']') {
      depth--;
      newline();
      output.push(token);
    } else if (token === ',') {
      output.push(token);
      newline();
    } else output.push(token === ':' ? ': ' : token);
  }
  return output.join('');
}
