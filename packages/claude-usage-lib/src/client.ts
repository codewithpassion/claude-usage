import { resolveToken } from "./token.js";
import type { GetUsageOptions, UsageResponse } from "./types.js";

const USAGE_URL = "https://api.anthropic.com/api/oauth/usage";
const DEFAULT_USER_AGENT = "claude-code/2.1.76";
const BILLING_HEADER = "cc_version=2.1.76; cc_entrypoint=claude; cch=00000;";
const BETA_HEADER = "oauth-2025-04-20";

export class UsageApiError extends Error {
  status: number;
  body: string;
  constructor(status: number, body: string) {
    super(`Claude usage API returned ${status}: ${body.slice(0, 500)}`);
    this.name = "UsageApiError";
    this.status = status;
    this.body = body;
  }
}

export async function getUsage(opts: GetUsageOptions = {}): Promise<UsageResponse> {
  const token = await resolveToken({ token: opts.token, configPath: opts.configPath });
  const fetchImpl = opts.fetch ?? fetch;
  const userAgent = opts.userAgent ?? DEFAULT_USER_AGENT;

  const res = await fetchImpl(USAGE_URL, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": userAgent,
      "anthropic-beta": BETA_HEADER,
      "x-anthropic-billing-header": BILLING_HEADER,
    },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new UsageApiError(res.status, body);
  }

  return (await res.json()) as UsageResponse;
}
