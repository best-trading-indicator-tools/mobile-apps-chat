type Source = { name?: string; url: string; text: string };

/** Match explicit monetary or percentage ranges, retaining units and both endpoints. */
function ranges(text: string) {
  const result = new Map<string, string>();
  for (const match of text.matchAll(/([$€£]?)\s*(\d[\d,]*(?:\.\d+)?)\s*(%?)\s*(?:[-–—]|\bto\b)\s*([$€£]?)\s*(\d[\d,]*(?:\.\d+)?)\s*(%?)/gi)) {
    const unit = match[1] || match[4] || match[3] || match[6];
    if (!unit || ((match[1] || match[4]) && (match[3] || match[6])) || (match[1] && match[4] && match[1] !== match[4])) continue;
    result.set([unit, Number(match[2].replaceAll(',', '')), Number(match[5].replaceAll(',', ''))].join('/'), match[0].trim());
  }
  return result;
}

/** Detect an explicit historical attribution that points exclusively to another selected source. */
export function conflictingAttributions(answer: string, sources: Source[], question: string): string[] {
  if (!ranges(answer).size && !answer.includes('](')) return [];
  const checked = sources.filter(s => s.name).map(s => ({ ...s, amounts: ranges(s.text) }));
  const names = [...new Set(checked.flatMap(s => s.name ? [s.name] : []))];
  const defects = new Set<string>();
  const questionRanges = ranges(question);
  // Keep a trailing source link with the sentence it documents.
  for (const passage of answer.replace(/([.!?])\s+(?=\[[^\]]+\]\(https?:)/g, '$1').split(/\n|(?<=[.!?])\s+/)) {
    const links = [...passage.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map(m => m[1]);
    if (links.some(url => !checked.some(s => s.url === url))) continue;
    const line = passage.replace(/\]\(https?:\/\/[^)]+\)/g, ']').replace(/[*_]/g, '');
    const named = names.filter(n => line.toLowerCase().includes(n.toLowerCase()));
    if (named.length !== 1) continue;
    const name = named[0];
    const afterName = line.slice(line.toLowerCase().indexOf(name.toLowerCase()) + name.length);
    if (!/^(?:[’']s\s+(?:playbook|guide|example|post|study))?\s+(?:reportedly\s+)?(?:says?|said|suggests?|recommends?|reported|reports?|pays?|paid|charges?|charged|used|uses?|offers?|sets?)\b/i.test(afterName)) continue;
    const own = checked.filter(s => s.name === name);
    const cited = checked.filter(s => links.includes(s.url));
    if (cited.length && !cited.some(s => s.name === name || s.text.toLowerCase().includes(name.toLowerCase()))) {
      defects.add(`The claim about ${name} links to ${cited.map(s => s.name).join(', ')}. The cited material does not mention ${name}. Check the actual source and correct the attribution or remove the unsupported claim.`);
    }
    for (const [key, amount] of ranges(line)) {
      if (own.some(s => s.amounts.has(key))) continue;
      // Let the reviewer handle independent user evidence and unfamiliar citations.
      if (question.toLowerCase().includes(name.toLowerCase()) && questionRanges.has(key)) continue;
      const other = checked.find(s => s.name !== name && s.amounts.has(key));
      if (other) defects.add(`Check the attribution of ${amount} to ${name}. That range appears in the selected record for ${other.name} (${other.url}) and is absent from the selected material for ${name} (${own[0].url}). Use a supported figure and its original citation or omit the figure.`);
    }
  }
  return [...defects];
}
