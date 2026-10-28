import { load } from "cheerio";
import { createHash } from "node:crypto";
import { APPLE_GUIDELINES_URL } from "./apple-policy-types";

export type AppleGuideline = { number: string; title: string; anchor: string; text: string };
export type AppleGuidelines = {
  url: string; fetchedAt: string; sourceDate: string; hash: string;
  introduction: string; beforeSubmission: string; afterSubmission: string; sections: AppleGuideline[];
};

export function parseAppleGuidelines(html: string, fetchedAt: string): AppleGuidelines {
  const $ = load(html);
  const main = $("main");
  if (!/App Review Guidelines/i.test(main.find("h1").text())) throw new Error("Unexpected Apple guidelines page");
  main.find("script, style, nav, header, footer, [hidden], .custom-tooltip-icon").remove();
  const clean = (text: string) => text.replace(/\s+/g, " ").trim();
  const sectionNumber = (title: string, anchor?: string) => {
    const number = title.match(/^([1-5]\.\d+(?:\.\d+)*(?:\([a-z]\))?)(?=\s|:|$)/)?.[1];
    if (number) return number;
    const roman = anchor?.match(/^([1-5]\.\d+(?:\.\d+)*)([ivx]+)$/);
    return roman ? `${roman[1]}(${roman[2]})` : undefined;
  };
  const sections: AppleGuideline[] = [];
  main.find("li[id]").each((_, element) => {
    const item = $(element);
    const title = clean(item.children("strong").first().text());
    const number = sectionNumber(title, item.attr("id"));
    if (!number) return;
    const copy = item.clone();
    // Children are represented separately, with their own guideline numbers.
    copy.find("li[id]").each((_, child) => {
      if (sectionNumber(clean($(child).children("strong").first().text()), $(child).attr("id"))) $(child).remove();
    });
    copy.find("p, li, br").append(" ");
    sections.push({ number, title, anchor: item.attr("id")!, text: clean(copy.text()) });
  });
  const numbers = new Set(sections.map(item => item.number));
  if (sections.length < 100 || numbers.size !== sections.length || !["1.2", "2.3.1", "3.1.1", "3.1.2", "4.3", "5.1.1", "5.6"].every(id => numbers.has(id))) {
    throw new Error("Incomplete or changed Apple guidelines structure");
  }
  const sourceDate = clean(main.text()).match(/Last Updated:\s*([A-Za-z]+ \d{1,2}, \d{4})/)?.[1];
  if (!sourceDate) throw new Error("Missing Apple source date");
  const introHeading = main.find("h3").filter((_, e) => clean($(e).text()) === "Introduction").first();
  const introduction = clean(introHeading.nextUntil("h3").text());
  const beforeSubmission = clean(main.find("#before-you-submit").nextUntil("h3").text());
  const afterSubmission = clean(main.find("#after-you-submit").nextUntil("h3").text());
  const source = { sourceDate, introduction, beforeSubmission, afterSubmission, sections };
  if (JSON.stringify(source).length < 60000 || JSON.stringify(source).length > 200000 || !introduction || !afterSubmission) throw new Error("Incomplete Apple policy text");
  return { url: APPLE_GUIDELINES_URL, fetchedAt, hash: createHash("sha256").update(JSON.stringify(source)).digest("hex"), ...source };
}
