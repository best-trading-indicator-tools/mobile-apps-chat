import Link from '@/components/Link';

export const metadata = { title: 'Founder research connector privacy policy', description: 'What the GimmeTheSauce directory MCP connector receives from your assistant, how requests are processed in memory, and how to ask for deletion.', alternates: { canonical: '/directory/privacy' } };

export default function DirectoryPrivacy() {
  return <>
    <h1>Connector privacy policy</h1>
    <p>David Attias operates the GimmeTheSauce directory connector. This policy covers requests to the public MCP endpoint at <code className="break-all">/mcp/directory</code>.</p>
    <h2>What reaches Sauce</h2>
    <p>Your assistant sends the tool name and the search fields it chooses, such as a founder name, public product, topic and result limit. The server searches the Sauce library and returns public source notes. A session does not require an account. Use a short public topic and leave out credentials, personal information and private business figures.</p>
    <h2>Processing and retention</h2>
    <p>Sauce processes the request in memory. The connector does not save the query or result in an application database or intentionally log its contents. The application records aggregate usage by tool name and connection type with Vercel Web Analytics. It does not send tool arguments to analytics or an AI provider.</p>
    <p>Vercel hosts the endpoint and processes connection information, such as IP addresses and request timing, under its own infrastructure and log retention settings. Your assistant provider handles the conversation and its copy of tool results under its own privacy settings. Browser visits to the Sauce website are covered by the <Link href="/trust">website data guide</Link>.</p>
    <h2>Contact</h2><p>For privacy questions or deletion requests, <Link href="/directory/support">contact David</Link>. Please give the approximate time of the request and leave out confidential information.</p>
  </>;
}
