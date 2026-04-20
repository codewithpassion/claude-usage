export interface UsageWindow {
  utilization: number;
  resets_at: string;
}

export interface ExtraUsage {
  is_enabled: boolean;
  monthly_limit: number | null;
  used_credits: number | null;
  utilization: number | null;
}

export interface UsageResponse {
  five_hour: UsageWindow;
  seven_day: UsageWindow;
  seven_day_sonnet: UsageWindow;
  extra_usage: ExtraUsage;
}

export interface GetUsageOptions {
  token?: string;
  configPath?: string;
  userAgent?: string;
  fetch?: typeof fetch;
}
