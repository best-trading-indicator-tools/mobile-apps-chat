// Per-app setup steps for the MCP connections. Shared by /connect and the workspace panel.
// Client components import this file, so it must not import the roster-heavy catalog.
const ORIGIN = 'https://gimmethesauce.com';
const SAUCE_MCP_URL = `${ORIGIN}/mcp`;
export const SAUCE_WORKSPACE_MCP_URL = `${ORIGIN}/mcp/workspace`;
const SKILL_URL = `${ORIGIN}/api/integrations/skill`;

export type AssistantClient = { id: string; label: string; instruction: string; command?: string; skill?: { instruction: string; command: string } };

// OpenCode reads skills from ~/.config/opencode/skills; the ZIP holds a top-level sauce-mentors folder.
const openCodeSkill = {
  instruction: 'Install the skill once on macOS or Linux. OpenCode picks it up in new sessions.',
  command: `mkdir -p ~/.config/opencode/skills && curl -fsSL ${SKILL_URL} -o /tmp/sauce-mentors.zip && unzip -oq /tmp/sauce-mentors.zip -d ~/.config/opencode/skills && rm /tmp/sauce-mentors.zip`,
};

/** Setup for the public research server, which needs no sign-in. */
export const RESEARCH_CLIENTS: AssistantClient[] = [
  { id: 'claude-code', label: 'Claude Code', instruction: 'Run this in your terminal, then start a new Claude Code session.', command: `claude mcp add --transport http --scope user sauce ${SAUCE_MCP_URL}` },
  { id: 'codex', label: 'Codex', instruction: 'Run this in your terminal, then start a new Codex session.', command: `codex mcp add sauce --url ${SAUCE_MCP_URL}` },
  { id: 'opencode', label: 'OpenCode', instruction: 'Run this in your terminal. Restart OpenCode, then ask it to use Sauce.', command: `opencode mcp add sauce --url ${SAUCE_MCP_URL}`, skill: openCodeSkill },
  { id: 'antigravity', label: 'Antigravity CLI', instruction: 'Type /mcp in agy and add a remote server with the URL, or add it as "serverUrl" under mcpServers in ~/.gemini/config/mcp_config.json. Then start a new agy session.' },
  { id: 'gemini-cli', label: 'Gemini CLI', instruction: 'For Gemini Code Assist Standard or Enterprise licenses (free and Google AI Pro/Ultra accounts now use Antigravity CLI). Run this in your project folder, then start a new session there.', command: `gemini mcp add --transport http sauce ${SAUCE_MCP_URL}` },
  { id: 'claude', label: 'Claude', instruction: 'Add a custom connector in Claude’s connector settings and paste the URL.' },
  { id: 'cursor', label: 'Cursor', instruction: 'Add a remote MCP server in Cursor’s settings and paste the URL.' },
  { id: 'other', label: 'Other MCP app', instruction: 'Add the URL as a remote Streamable HTTP server. No sign-in is needed.' },
];

/** Setup for the signed-in workspace server, which uses Sauce OAuth. */
export const WORKSPACE_CLIENTS: AssistantClient[] = [
  { id: 'claude', label: 'Claude', instruction: 'Paste the URL into a custom connector in Claude’s connector settings.' },
  { id: 'chatgpt', label: 'ChatGPT', instruction: 'In developer mode, create an app with this URL and choose OAuth. Your plan or administrator must allow custom apps.' },
  { id: 'codex', label: 'Codex', instruction: 'Run this command, then run codex mcp login sauce to authorize access.', command: `codex mcp add sauce --url ${SAUCE_WORKSPACE_MCP_URL}` },
  { id: 'claude-code', label: 'Claude Code', instruction: 'Run this command, then open /mcp in Claude Code to authorize access.', command: `claude mcp add --transport http sauce ${SAUCE_WORKSPACE_MCP_URL}` },
  { id: 'opencode', label: 'OpenCode', instruction: 'Run this command, then run opencode mcp auth sauce to authorize access.', command: `opencode mcp add sauce --url ${SAUCE_WORKSPACE_MCP_URL}` },
  { id: 'gemini-cli', label: 'Gemini CLI', instruction: 'Run this command, then use /mcp auth sauce in Gemini CLI to authorize access.', command: `gemini mcp add --transport http sauce ${SAUCE_WORKSPACE_MCP_URL}` },
  { id: 'cursor', label: 'Cursor', instruction: 'Add a remote MCP server in Cursor and paste the workspace URL.' },
  { id: 'vscode', label: 'VS Code', instruction: 'Run “MCP: Add Server” in VS Code, choose HTTP, then paste the workspace URL.' },
  { id: 'other', label: 'Other MCP app', instruction: 'Add the URL as a remote server in a client that supports Streamable HTTP and OAuth.' },
];
