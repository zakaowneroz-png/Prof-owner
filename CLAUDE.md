# Project rules

## Reels, videos and social links → Agent Reach

Whenever the user gives a reel, video or social post link (Instagram, TikTok, YouTube, X, Reddit, LinkedIn, Facebook, Bilibili, etc.), use **Agent Reach** first to read it (the `agent-reach` skill / CLI). Fall back to other tools only if Agent Reach can't get the content.

If `agent-reach` is not installed, install it:

```bash
uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip
agent-reach setup
```

Never install the `agent-reach` package from PyPI (it is a different project).
