export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  if (!request.body || !/^application\/json(?:\s*;|\s*$)/i.test(request.headers.get("content-type") ?? "")) return;
  const reader = request.body.getReader(), decoder = new TextDecoder("utf-8", { fatal: true });
  let text = "", bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      bytes += value.byteLength;
      if (bytes > maxBytes) { await reader.cancel(); return; }
      text += decoder.decode(value, { stream: true });
    }
  } catch {
    return;
  } finally {
    reader.releaseLock();
  }
}
