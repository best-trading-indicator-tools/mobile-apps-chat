# gimmethesauce-connect

Use the AI assistant already signed in on your computer for [GimmeTheSauce](https://gimmethesauce.com) mentor chats and calls. It works with OpenAI Codex, Claude Code, Grok, Antigravity and DeepSeek through Ollama.

## Use

Requires [Node.js 22 or later](https://nodejs.org/en/download). Run this, keep the terminal open, then pair from [gimmethesauce.com/connect](https://gimmethesauce.com/connect#computer):

```
npx -y gimmethesauce-connect@latest
```

Press Ctrl+C to disconnect.

## What it does

- Listens only on `127.0.0.1:48765` and accepts requests only from `https://gimmethesauce.com`.
- Asks in the terminal before pairing a browser and before each Claude Code reply.
- Runs your assistant in its most restricted mode: read-only, with no shell, file tools or plugins. Web search is optional.
- Deletes each reply's temporary files when it finishes. Your assistant's login stays with that assistant; this package never reads it.
