export async function loadScriptUrl(): Promise<string> {
  const baked = process.env.NEXT_PUBLIC_SCRIPT_URL?.trim() ?? "";
  if (baked) return baked;
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const response = await fetch(`${base}/config.json`, { cache: "no-store" });
  if (!response.ok) return "";
  const data = (await response.json()) as { scriptUrl?: unknown };
  return typeof data.scriptUrl === "string" ? data.scriptUrl.trim() : "";
}
