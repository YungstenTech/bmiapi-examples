// One bmiapi title search with the fetch built into Node 22. No dependencies.
// Run: BMIAPI_KEY=bmi_YOUR_KEY node typescript/search.ts "STAND BY ME"
// Node 22.21.0 or later runs this file as is.

const BASE_URL = "https://bmiapi.com/api/v1/";

// The fields this script reads. The full schema is at https://bmiapi.com/api/openapi.
type Accepted = {
  jobId: string;
  status: "queued" | "scraping";
  pollUrl: string;
  retryAfterSeconds: number;
};
type Job =
  | { status: "queued" | "scraping"; retryAfterSeconds?: number }
  | { status: "completed"; response: unknown }
  | { status: "failed"; errorCode: string };

const sleepSeconds = (seconds: number) =>
  new Promise((resolve) => setTimeout(resolve, seconds * 1000));

// Seconds from the Retry-After header, or the fallback.
function retryAfterSeconds(res: Response, fallback: number): number {
  const seconds = Number(res.headers.get("retry-after"));
  return Number.isFinite(seconds) && seconds > 0 ? seconds : fallback;
}

function printJson(value: unknown): void {
  console.log(JSON.stringify(value, null, 2));
}

async function main(): Promise<void> {
  const key = process.env.BMIAPI_KEY;
  if (!key) throw new Error("Set BMIAPI_KEY to your bmiapi key.");
  const title = process.argv[2] ?? "STAND BY ME";
  const auth = { Authorization: `Bearer ${key}` };

  const res = await fetch(new URL("title-search", BASE_URL), {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  const text = await res.text();

  // 200: the answer, saved or live.
  if (res.status === 200) return printJson(JSON.parse(text));
  if (res.status !== 202) throw new Error(`HTTP ${res.status}: ${text}`);

  // 202: the lookup is queued. Wait for Retry-After, then poll the job.
  const accepted: Accepted = JSON.parse(text);
  let delay = retryAfterSeconds(res, accepted.retryAfterSeconds);
  while (true) {
    await sleepSeconds(delay);
    const poll = await fetch(accepted.pollUrl, { headers: auth });
    const pollText = await poll.text();
    if (poll.status === 429) {
      delay = retryAfterSeconds(poll, 5);
      continue;
    }
    if (poll.status !== 200) throw new Error(`HTTP ${poll.status}: ${pollText}`);
    const job: Job = JSON.parse(pollText);
    if (job.status === "completed") return printJson(job.response);
    if (job.status === "failed") throw new Error(`Lookup failed: ${job.errorCode}`);
    delay = retryAfterSeconds(poll, job.retryAfterSeconds ?? 3);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
