// Only the local companion serves a page with this marker.
export const connected =
  location.origin === "http://127.0.0.1:8747" &&
  document.documentElement.dataset.lookup === "ready";
export async function lookup(url, signal) {
  const response = await fetch("/lookup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
    signal,
  });
  const result = await response.json();
  if (!response.ok || typeof result.hit !== "boolean") {
    const error = new Error("Lookup failed");
    if (typeof result.error === "string") error.userMessage = result.error;
    throw error;
  }
  return result;
}
