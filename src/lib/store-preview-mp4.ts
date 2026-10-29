/** Normalize the decode clock in Apple's single-track fragmented MP4s.
 * Payloads and byte offsets are unchanged; only the per-fragment base timestamps move.
 * This prevents a 30-second HLS preview from looking like a 40-second clip with a blank opening.
 */
export function normalizeStoreTrack(input: ArrayBuffer): ArrayBuffer {
  const buffer = input.slice(0), view = new DataView(buffer);
  const timestamps: { offset: number; wide: boolean; value: bigint }[] = [];
  let tracks = 0;
  const kind = (offset: number) => String.fromCharCode(...new Uint8Array(buffer, offset, 4));
  function visit(start: number, end: number, depth: number) {
    if (depth > 5) throw new Error('Unsupported store preview structure.');
    for (let at = start; at < end;) {
      if (at + 8 > end) throw new Error('Incomplete store preview file.');
      const type = kind(at + 4), shortSize = view.getUint32(at);
      if (shortSize === 1 && at + 16 > end) throw new Error('Incomplete store preview file.');
      const size = shortSize === 1 ? Number(view.getBigUint64(at + 8)) : shortSize || end - at;
      const header = shortSize === 1 ? 16 : 8, data = at + header;
      if (!Number.isSafeInteger(size) || size < header || at + size > end) throw new Error('Invalid store preview structure.');
      if (type === 'trak') tracks++;
      if (['moov', 'trak', 'moof', 'traf'].includes(type)) visit(data, at + size, depth + 1);
      if (type === 'tfdt') {
        const wide = view.getUint8(data) === 1;
        if (view.getUint8(data) > 1 || data + (wide ? 12 : 8) > at + size) throw new Error('Unsupported store preview timestamp.');
        timestamps.push({ offset: data + 4, wide, value: wide ? view.getBigUint64(data + 4) : BigInt(view.getUint32(data + 4)) });
      }
      // Index tables carry their own clocks; don't normalize a layout we haven't implemented.
      if (['sidx', 'mfra'].includes(type)) throw new Error('This store preview needs an original video upload.');
      at += size;
    }
  }
  visit(0, buffer.byteLength, 0);
  if (!timestamps.length) return input;
  if (tracks !== 1) throw new Error('This store preview uses an unsupported multi-track stream. Upload the original video.');
  const origin = timestamps.reduce((min, t) => t.value < min ? t.value : min, timestamps[0].value);
  for (const timestamp of timestamps) {
    const normalized = timestamp.value - origin;
    if (timestamp.wide) view.setBigUint64(timestamp.offset, normalized);
    else view.setUint32(timestamp.offset, Number(normalized));
  }
  return buffer;
}
