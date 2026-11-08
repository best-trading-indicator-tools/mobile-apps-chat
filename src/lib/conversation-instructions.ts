/** Keep quoted examples, pasted code, and links in the prompt for the model.
 * Local speaker and attachment selection should only read the surrounding request.
 */
export function instructionText(text: string) {
  return text.replace(
    /^s*>[^\n]*|\x60{3}[\s\S]*?(?:\x60{3}|$)|\x60[^\x60\n]*\x60|“[^”]*”|«[^»]*»|"[^"\n]*"|(?:^|(?<=\s))['‘][^'’\n]+['’](?=\s|[,.?!;:]|$)|https?:\/\/\S+/gm,
    ' ',
  );
}
