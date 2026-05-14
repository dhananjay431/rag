const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

export async function getHealth() {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error("Backend health check failed");
  return res.json();
}

export async function uploadPdf(file) {
  const form = new FormData();
  form.append("pdf", file);
  const res = await fetch(`${API_BASE}/upload-pdf`, {
    method: "POST",
    body: form,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "PDF upload failed");
  return data;
}

export async function streamChat({question, history, onToken, onSources}) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({question, history}),
  });

  if (!res.ok || !res.body) throw new Error("Chat request failed");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, {stream: true});
    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const rawEvent of events) {
      const eventName = rawEvent.match(/^event: (.+)$/m)?.[1];
      const dataLine = rawEvent.match(/^data: (.+)$/m)?.[1];
      if (!eventName || !dataLine) continue;
      const payload = JSON.parse(dataLine);
      if (eventName === "token") onToken(payload.token || "");
      if (eventName === "sources") onSources(payload.sources || []);
      if (eventName === "error")
        throw new Error(payload.error || "Chat failed");
    }
  }
}
