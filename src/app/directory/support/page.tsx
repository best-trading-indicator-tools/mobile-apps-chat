import { SPONSOR_EMAIL } from '@/lib/sponsorship';

export const metadata = { title: 'Founder research connector support', description: 'Help connecting the GimmeTheSauce directory MCP server over Streamable HTTP, reporting a missing source, or requesting a research correction.', alternates: { canonical: '/directory/support' } };

export default function DirectorySupport() {
  return <>
    <h1>Connector support</h1>
    <p>For help connecting GimmeTheSauce, a missing source, a privacy request or a research correction, email David Attias at <a href={`mailto:${SPONSOR_EMAIL}`}>{SPONSOR_EMAIL}</a>.</p>
    <p>If setup fails, use <code className="break-all">https://gimmethesauce.com/mcp/directory</code> with Streamable HTTP and no authentication. Opening the address directly in a browser returns a method error. An MCP client connects with a POST request.</p>
    <p>Include your assistant’s name, a short public example and the approximate time of the error. For a correction, include the original source URL and the claim you want reviewed.</p>
  </>;
}
