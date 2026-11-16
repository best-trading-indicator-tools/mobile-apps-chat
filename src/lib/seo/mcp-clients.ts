import { RESEARCH_CLIENTS } from '@/lib/integrations/clients';

// One install page per assistant, built on the same commands as /connect so they never disagree.
export const MCP_URL = 'https://gimmethesauce.com/mcp';
export const MCP_NAME = 'sauce';

const cursorConfig = Buffer.from(JSON.stringify({ url: MCP_URL })).toString('base64');

export type McpClientPage = {
  id: string; name: string; kind: 'terminal' | 'app' | 'editor';
  title: string; description: string;
  steps: string[]; command?: string; oneClick?: { label: string; href: string };
  config?: { file: string; json: string };
  /** Who the page is for, when the assistant's own access rules changed. */
  note?: string;
};

const command = (id: string) => RESEARCH_CLIENTS.find(c => c.id === id)?.command;

export const MCP_CLIENTS: McpClientPage[] = [
  { id: 'claude-code', name: 'Claude Code', kind: 'terminal',
    title: 'Sauce MCP Server for Claude Code: Founder Mentors in Your Terminal',
    description: 'Add Sauce’s founder mentors and sourced app growth research to Claude Code with one command. Free, no account and no API key.',
    steps: ['Run the command in your terminal.', 'Start a new Claude Code session.', 'Ask: “Use Sauce to find a mentor for my paywall question.”'], command: command('claude-code') },
  { id: 'codex', name: 'Codex', kind: 'terminal',
    title: 'Sauce MCP Server for OpenAI Codex: App Growth Mentors in Codex',
    description: 'Connect Sauce’s founder mentors and sourced growth research to the Codex CLI with one command. Free, no sign-in.',
    steps: ['Run the command in your terminal.', 'Start a new Codex session.', 'Ask: “Use Sauce: which mentor should review my onboarding?”'], command: command('codex') },
  { id: 'cursor', name: 'Cursor', kind: 'editor',
    title: 'Sauce MCP Server for Cursor: One-Click Install',
    description: 'Install Sauce’s founder mentors and sourced growth research in Cursor with one click, or paste the server URL. Free and read-only.',
    steps: ['Select “Add to Cursor” and confirm in Cursor.', 'Or open Cursor Settings → MCP, add a new server and paste the URL.', 'In chat, ask Cursor to use Sauce.'],
    oneClick: { label: 'Add to Cursor', href: `cursor://anysphere.cursor-deeplink/mcp/install?name=${MCP_NAME}&config=${cursorConfig}` },
    config: { file: '~/.cursor/mcp.json', json: JSON.stringify({ mcpServers: { [MCP_NAME]: { url: MCP_URL } } }, null, 2) } },
  { id: 'vscode', name: 'VS Code', kind: 'editor',
    title: 'Sauce MCP Server for VS Code and GitHub Copilot: One-Click Install',
    description: 'Add Sauce’s founder mentors to VS Code agent mode with one click, or with “MCP: Add Server”. Free, no API key.',
    steps: ['Select “Add to VS Code” and confirm the install.', 'Or run “MCP: Add Server” from the Command Palette, choose HTTP and paste the URL.', 'In agent mode, ask Copilot to use Sauce.'],
    oneClick: { label: 'Add to VS Code', href: `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: MCP_NAME, type: 'http', url: MCP_URL }))}` },
    config: { file: '.vscode/mcp.json', json: JSON.stringify({ servers: { [MCP_NAME]: { type: 'http', url: MCP_URL } } }, null, 2) } },
  { id: 'claude', name: 'Claude', kind: 'app',
    title: 'Sauce Connector for Claude: Founder Mentors in Claude.ai and Claude Desktop',
    description: 'Add Sauce as a custom connector in Claude to bring founder mentors and sourced app growth research into your chats. Free, no sign-in.',
    steps: ['Open Claude’s settings, then Connectors.', 'Add a custom connector and paste the URL.', 'Enable it in a chat and ask Claude to use Sauce.'] },
  { id: 'chatgpt', name: 'ChatGPT', kind: 'app',
    title: 'Sauce MCP for ChatGPT: Add Founder Mentors as a ChatGPT App',
    description: 'Connect Sauce to ChatGPT in developer mode to use founder mentors and sourced growth research in your chats. Free research, no sign-in.',
    steps: ['Turn on developer mode in ChatGPT’s connector settings. Your plan or administrator must allow it.', 'Create an app, paste the URL and choose no authentication.', 'Select the app in a chat and ask ChatGPT to use Sauce.'] },
  { id: 'gemini-cli', name: 'Gemini CLI', kind: 'terminal',
    title: 'Sauce MCP Server for Gemini CLI',
    description: 'Add Sauce’s founder mentors and sourced growth research to Gemini CLI with one command. Free, no account.',
    steps: ['Run the command in your project folder.', 'Start a new Gemini CLI session there.', 'Ask Gemini to use Sauce.'], command: command('gemini-cli'),
    note: 'Google moved free and Google AI Pro/Ultra access from Gemini CLI to Antigravity CLI on June 18, 2026. Gemini CLI remains for Gemini Code Assist Standard and Enterprise licenses and paid API keys. On a free or Google AI plan, use the Antigravity CLI setup instead.' },
  { id: 'antigravity', name: 'Antigravity CLI', kind: 'terminal',
    title: 'Sauce MCP Server for Google Antigravity CLI (agy)',
    description: 'Add Sauce’s founder mentors and sourced growth research to Google’s Antigravity CLI as a remote MCP server. Free, no account.',
    steps: ['Type /mcp in agy to open the MCP manager and add a remote server with the URL.', 'Or paste the config into ~/.gemini/config/mcp_config.json (or .agents/mcp_config.json in a project).', 'Start a new agy session and ask it to use Sauce.'],
    config: { file: '~/.gemini/config/mcp_config.json', json: JSON.stringify({ mcpServers: { [MCP_NAME]: { serverUrl: MCP_URL } } }, null, 2) } },
  { id: 'opencode', name: 'OpenCode', kind: 'terminal',
    title: 'Sauce MCP Server for OpenCode',
    description: 'Add Sauce’s founder mentors and sourced growth research to OpenCode with one command. Free, no account.',
    steps: ['Run the command in your terminal.', 'Restart OpenCode.', 'Ask OpenCode to use Sauce.'], command: command('opencode') },
];

export function getMcpClient(id: string) {
  return MCP_CLIENTS.find(c => c.id === id);
}
