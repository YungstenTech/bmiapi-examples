# Connect bmiapi to Claude

The bmiapi MCP server is at `https://bmiapi.com/mcp`. It is stateless Streamable HTTP with JSON responses. You can connect by URL and sign in, or send an API key as the `Authorization` header.

Setup for VS Code, Codex and other MCP clients is at https://bmiapi.com/docs/mcp?ref=examples-repo.

Sign-in with OAuth works for Claude, Grok and apps on your own computer, such as Claude Code. A hosted agent or a web app sends an API key instead.

## Claude.ai and Claude Desktop

1. In Claude, open Customize, then Connectors. Click + Add, then Add custom connector.
2. Name it bmiapi and paste the address `https://bmiapi.com/mcp`. If Claude asks how to register, pick Register automatically. Click Connect.
3. Sign in to bmiapi (a free account works). Ask Claude who wrote a song.

## Claude Code

```sh
claude mcp add --transport http bmiapi https://bmiapi.com/mcp
```

Then run `claude`, type `/mcp`, and sign in to bmiapi.

To use an API key instead of signing in, add the header. This reads the key from `BMIAPI_KEY`:

```sh
claude mcp add --transport http bmiapi https://bmiapi.com/mcp \
  --header "Authorization: Bearer $BMIAPI_KEY"
```

## Tools

| Tool | What it answers | Cost |
| --- | --- | --- |
| `search_songs` | Works by title, with society shares and registered publisher contacts | Free when saved, otherwise 1 live lookup |
| `search_writers` | Writers by name, with two preview titles; with catalog, every work in that writer's catalog | Free when saved, otherwise 1 live lookup per page |
| `search_publishers` | Publishers by name, with contacts and two preview titles; with catalog, every work in that publisher's catalog | Free when saved, otherwise 1 live lookup per page |
| `search_performers` | Performer credits and work previews by name | Free when saved, otherwise 1 live lookup |
| `find_song_by_iswc` | One work by ISWC | Free when saved, otherwise 1 live lookup |
| `find_song_by_bmi_work_id` | One work by BMI Work ID | Free when saved, otherwise 1 live lookup |
| `check_lookup` | A queued lookup's place in line, or its answer | Free |

The server also lists forensics tools for workspace members. The [docs](https://bmiapi.com/docs?ref=examples-repo#mcp) describe them.

Repeating a saved answer stays free. A tool call that asks BMI now uses one live lookup from your plan.
