# claude-usage

A Turborepo monorepo containing a small TypeScript library and CLI for reading Claude Pro/Max/Team usage statistics via Anthropic's OAuth usage endpoint.

- `packages/claude-usage-lib` — typed client around `GET https://api.anthropic.com/api/oauth/usage`.
- `apps/claude-usage-cli` — `claude-usage` CLI that renders the response as a pretty table or JSON.

## ⚠️ Disclaimer — read before using

**This project comes with no guarantees of any kind.** It is provided as-is, without warranty of any kind, express or implied. Use it at your own risk.

- **The endpoint is undocumented and unofficial.** Anthropic can change, restrict, or remove the `/api/oauth/usage` endpoint, its headers, its authentication model, or its response shape **at any time and without notice**. When that happens, this code will break.
- **This may violate Anthropic's Terms of Service.** Accessing internal OAuth endpoints with your own tooling — rather than through the official Claude Code CLI — is not a supported use case. Doing so **may result in your account being rate-limited, suspended, or permanently banned**, and may breach the ToS you agreed to.
- **You are solely responsible** for any consequences of running this software, including account actions taken by Anthropic, data loss, or service disruption.
- This project is **not affiliated with, endorsed by, or supported by Anthropic** in any way.

If any of that is not acceptable to you, do not use this repository.

## Usage

Requires [Bun](https://bun.sh) and a Claude Pro/Max/Team subscription with a valid OAuth token from `claude /login`.

```bash
bun install
bunx turbo run build

# pretty table
node apps/claude-usage-cli/dist/index.js

# JSON
node apps/claude-usage-cli/dist/index.js --json

# explicit token
node apps/claude-usage-cli/dist/index.js --token sk-ant-oat01-...
```

The token is resolved in this order:

1. `--token` CLI flag
2. `CLAUDE_CODE_OAUTH_TOKEN` environment variable
3. `claudeAiOauth.accessToken` in `~/.claude/.credentials.json`
4. `accessToken` in `~/.claude/config.json`

## Library

```ts
import { getUsage } from "claude-usage-lib";

const usage = await getUsage(); // or { token }, { fetch }, etc.
console.log(usage.five_hour.utilization);
```

## License

MIT — see [LICENSE](./LICENSE). The disclaimer above still applies.
