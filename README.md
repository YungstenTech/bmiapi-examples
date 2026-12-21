# bmiapi examples

[bmiapi](https://bmiapi.com/?ref=examples-repo) is a typed, metered JSON API and MCP server for BMI Songview searches. Ask who wrote a song, who controls it, and who to call: an answer lists the writers, publishers, society shares and registered publisher contacts that Songview shows. Songview covers BMI, ASCAP, SESAC and GMR works.

This repo has small examples that call it.

- Docs: https://bmiapi.com/docs?ref=examples-repo
- MCP setup for Claude, Grok, Claude Code and other clients: https://bmiapi.com/docs/mcp?ref=examples-repo
- OpenAPI spec: https://bmiapi.com/openapi.json
- Pricing: https://bmiapi.com/pricing?ref=examples-repo

## Get a key

1. Sign up at https://bmiapi.com/signup?ref=examples-repo. A free account works.
2. Your API keys are in the dashboard. They start with `bmi_`.
3. Put the key in your environment:

```sh
export BMIAPI_KEY="bmi_YOUR_KEY"
```

## Examples

| Path | What it shows |
| --- | --- |
| [`curl/search.sh`](curl/search.sh) | One title search with curl and jq |
| [`typescript/search.ts`](typescript/search.ts) | One title search with Node 22 `fetch`, no dependencies |
| [`python/search.py`](python/search.py) | One title search with the Python standard library |
| [`examples/sample-response.json`](examples/sample-response.json) | The response shape, with placeholder values |
| [`mcp/claude.md`](mcp/claude.md) | Connect from Claude, Claude Desktop and Claude Code |
| [`mcp/grok.md`](mcp/grok.md) | Connect from Grok and the xAI API |
| [`server.json`](server.json) | Entry for the MCP registry (`com.bmiapi/bmiapi`) |

## Run a search

```sh
sh curl/search.sh "STAND BY ME"
node typescript/search.ts "STAND BY ME"   # Node 22.21.0 or later
python3 python/search.py "STAND BY ME"
```

Each run is one search. A saved answer is free. Otherwise the search uses one live lookup from your plan.

A search returns one of two answers:

- `200`: the answer.
- `202`: the lookup is queued. Wait for `Retry-After`, then poll the `pollUrl` in the body until `status` is `completed` or `failed`. Polls are free.

The scripts handle both and print the answer as JSON.

There are six search endpoints: `title-search`, `writer-search`, `publisher-search`, `performer-search`, `work-id-search` and `iswc-search`, all under `https://bmiapi.com/api/v1/`. The docs list the request body for each. The OpenAPI spec is at https://bmiapi.com/openapi.json.

## Plans

- Free, $0: 10 live lookups a month.
- Builder, $49/month or $41/month billed annually: 50 live lookups a day.
- Label, $300/month or $250/month billed annually: 1,000 live lookups a day.
- Saved answers are free on every plan.

## About bmiapi

bmiapi is run by Yung Recs. It is not affiliated with, endorsed by or operated by BMI.

## License

MIT. See [LICENSE](LICENSE).
