/** Complete a matching draft without rewriting a single character the user typed. */
export function messageCompletion(
  input: string,
  candidates: readonly string[],
): string | null {
  if (
    input.length > 160 ||
    /[\r\n]/.test(input) ||
    (input.length > 0 && !input.trim())
  )
    return null;
  for (const raw of candidates) {
    const candidate = raw.trim();
    if (
      candidate.length < 5 ||
      candidate.length > 160 ||
      /[\r\n<>\[\]]/.test(candidate)
    )
      continue;
    if (
      candidate.length > input.length &&
      candidate.slice(0, input.length).toLowerCase() === input.toLowerCase()
    ) {
      return input + candidate.slice(input.length);
    }
  }
  return null;
}
