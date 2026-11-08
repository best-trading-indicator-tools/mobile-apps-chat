import type { AppMemory } from "../app-memory";
export function localDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
const escapeIcs = (value: string) =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n|\r/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
function fold(line: string) {
  const encoder = new TextEncoder();
  let current = "",
    bytes = 0;
  const parts: string[] = [];
  for (const char of line) {
    const n = encoder.encode(char).length;
    if (bytes + n > 73) {
      parts.push(current);
      current = " ";
      bytes = 1;
    }
    current += char;
    bytes += n;
  }
  return [...parts, current].join("\r\n");
}
export function reviewCalendar(
  items: { product: string; record: AppMemory }[],
  origin: string,
) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GimmeTheSauce//Experiment reviews//EN",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:Sauce experiment reviews",
  ];
  for (const { product, record } of items) {
    if (
      !record.reviewOn ||
      record.kind !== "experiment" ||
      !["planned", "running"].includes(record.status)
    )
      continue;
    const stamp = new Date(record.confirmedAt)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
    const link = new URL("/workspace", origin);
    link.search = new URLSearchParams({
      product,
      test: record.id,
      review: "1",
    }).toString();
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + product + "." + record.id + "@gimmethesauce.com",
      "DTSTAMP:" + stamp,
      "LAST-MODIFIED:" + stamp,
      "DTSTART:" + record.reviewOn.replace(/-/g, "") + "T090000",
      "DURATION:PT15M",
      "SUMMARY:" + escapeIcs("Review: " + record.title),
      "URL:" + link.href,
      "DESCRIPTION:" + escapeIcs("Record your result in Sauce.\n" + link.href),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:PT0M",
      "DESCRIPTION:" + escapeIcs("Review " + record.title),
      "END:VALARM",
      "END:VEVENT",
    );
  }
  return [...lines, "END:VCALENDAR", ""].map(fold).join("\r\n");
}
