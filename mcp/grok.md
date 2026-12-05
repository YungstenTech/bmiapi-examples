# Use bmiapi from Grok

## Grok on grok.com

1. On grok.com, open Plugins, then the Connectors tab, then New Connector, then Custom.
2. Name it bmiapi, paste the address `https://bmiapi.com/mcp`, and add the connector.
3. Sign in to bmiapi when Grok asks. Ask Grok who controls a song.

## The xAI API

The xAI API can call a remote MCP server during a response. xAI connects to the server from its side, so send a bmiapi API key, not the sign-in flow. Put the key in `authorization`. xAI sends it to bmiapi as `Authorization: Bearer <key>`.

`allowed_tools` keeps Grok to the lookup tools. Leave it out to allow every tool the server lists.

The request shape follows the xAI remote MCP docs: https://docs.x.ai/developers/tools/remote-mcp. Use any current Grok model in `model`.

### curl

```sh
curl https://api.x.ai/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -d @- <<EOF
{
  "model": "grok-4.7",
  "input": [
    { "role": "user", "content": "Who wrote Stand by Me, and who controls it?" }
  ],
  "tools": [
    {
      "type": "mcp",
      "server_url": "https://bmiapi.com/mcp",
      "server_label": "bmiapi",
      "allowed_tools": [
        "search_songs",
        "search_writers",
        "search_publishers",
        "search_performers",
        "find_song_by_iswc",
        "find_song_by_bmi_work_id",
        "check_lookup"
      ],
      "authorization": "$BMIAPI_KEY"
    }
  ]
}
EOF
```

### Python with xai-sdk

The xAI SDK names the tool list `allowed_tool_names`.

```python
import os

from xai_sdk import Client
from xai_sdk.chat import user
from xai_sdk.tools import mcp

client = Client(api_key=os.environ["XAI_API_KEY"])
chat = client.chat.create(
    model="grok-4.7",
    tools=[
        mcp(
            server_url="https://bmiapi.com/mcp",
            server_label="bmiapi",
            authorization=os.environ["BMIAPI_KEY"],
            allowed_tool_names=[
                "search_songs",
                "search_writers",
                "search_publishers",
                "search_performers",
                "find_song_by_iswc",
                "find_song_by_bmi_work_id",
                "check_lookup",
            ],
        ),
    ],
)
chat.append(user("Who wrote Stand by Me, and who controls it?"))
print(chat.sample().content)
```

The key goes to xAI with each request. Use a separate key for it, and revoke it from your bmiapi dashboard when you no longer need it.
