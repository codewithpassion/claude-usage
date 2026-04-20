import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

export interface ResolveTokenOptions {
  token?: string;
  configPath?: string;
  credentialsPath?: string;
}

export class TokenNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TokenNotFoundError";
  }
}

async function readJson(path: string): Promise<unknown | undefined> {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return undefined;
    throw new TokenNotFoundError(
      `Failed to read ${path}: ${(err as Error).message}`,
    );
  }
}

export async function resolveToken(opts: ResolveTokenOptions = {}): Promise<string> {
  if (opts.token && opts.token.trim()) return opts.token.trim();

  const envToken = process.env.CLAUDE_CODE_OAUTH_TOKEN;
  if (envToken && envToken.trim()) return envToken.trim();

  const credentialsPath =
    opts.credentialsPath ?? join(homedir(), ".claude", ".credentials.json");
  const creds = (await readJson(credentialsPath)) as
    | { claudeAiOauth?: { accessToken?: unknown } }
    | undefined;
  const credToken = creds?.claudeAiOauth?.accessToken;
  if (typeof credToken === "string" && credToken.trim()) return credToken.trim();

  const configPath = opts.configPath ?? join(homedir(), ".claude", "config.json");
  const config = (await readJson(configPath)) as { accessToken?: unknown } | undefined;
  if (typeof config?.accessToken === "string" && config.accessToken.trim()) {
    return config.accessToken.trim();
  }

  throw new TokenNotFoundError(
    `No Claude OAuth token found. Set CLAUDE_CODE_OAUTH_TOKEN, pass --token, or log in with \`claude /login\` (looked in ${credentialsPath} and ${configPath}).`,
  );
}
