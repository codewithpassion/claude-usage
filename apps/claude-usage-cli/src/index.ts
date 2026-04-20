import { Command } from "commander";
import {
  getUsage,
  TokenNotFoundError,
  UsageApiError,
  type UsageResponse,
  type UsageWindow,
} from "claude-usage-lib";

interface CliOptions {
  json?: boolean;
  token?: string;
}

function formatResetTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}

function formatWindow(label: string, w: UsageWindow): string {
  const pct = w.utilization.toFixed(1).padStart(5) + "%";
  return `  ${label.padEnd(18)} ${pct}   resets ${formatResetTime(w.resets_at)}`;
}

function printPretty(u: UsageResponse): void {
  console.log("Claude usage");
  console.log("");
  console.log(formatWindow("5-hour window", u.five_hour));
  console.log(formatWindow("7-day window", u.seven_day));
  console.log(formatWindow("7-day Sonnet", u.seven_day_sonnet));

  if (u.extra_usage?.is_enabled) {
    const e = u.extra_usage;
    const used = e.used_credits ?? 0;
    const limit = e.monthly_limit ?? "?";
    const pct = e.utilization != null ? `${e.utilization.toFixed(1)}%` : "n/a";
    console.log("");
    console.log("Extra usage (credits)");
    console.log(`  Used:         ${used} / ${limit}`);
    console.log(`  Utilization:  ${pct}`);
  }
}

async function run(opts: CliOptions): Promise<void> {
  const usage = await getUsage({ token: opts.token });
  if (opts.json) {
    console.log(JSON.stringify(usage, null, 2));
  } else {
    printPretty(usage);
  }
}

const program = new Command();
program
  .name("claude-usage")
  .description("Show Claude Pro/Max/Team usage for the current OAuth session.")
  .option("--json", "output raw JSON instead of a pretty table")
  .option("--token <token>", "OAuth token (overrides env and config.json)")
  .action(async (opts: CliOptions) => {
    try {
      await run(opts);
    } catch (err) {
      if (err instanceof TokenNotFoundError) {
        console.error(err.message);
      } else if (err instanceof UsageApiError) {
        console.error(`Usage API error (${err.status}): ${err.body.slice(0, 500)}`);
        if (err.status === 401 || err.status === 403) {
          console.error(
            'Hint: OAuth usage endpoint requires a Pro/Max/Team subscription token from `claude /login`.',
          );
        }
      } else {
        console.error(err instanceof Error ? err.message : String(err));
      }
      process.exit(1);
    }
  });

program.parseAsync(process.argv);
