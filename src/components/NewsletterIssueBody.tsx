// The body of a newsletter issue on the web. The email HTML keeps its own inline styles; these
// rules style the plain paragraphs, headings and lists that MailCheap's theme styles in the inbox.
const BODY = '[&_a]:text-[#d9480f] [&_a]:underline [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-[1.35rem] [&_h2]:font-semibold [&_h2]:leading-snug [&_h2]:tracking-tight [&_hr]:my-8 [&_hr]:border-[#e7e5e4] [&_img]:inline-block [&_li]:mb-2 [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-4 [&_strong]:text-[#111111] [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6';

export function NewsletterIssueBody({ html, className = '' }: { html: string; className?: string }) {
  return <article className={`overflow-hidden rounded-2xl border border-line-strong bg-[#fbfaf8] px-6 py-8 text-[1.02rem] leading-7 text-[#3f3f46] sm:px-10 sm:py-10 ${BODY} ${className}`}
    dangerouslySetInnerHTML={{ __html: html }} />;
}
