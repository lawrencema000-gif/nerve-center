// Client-side API helpers

export async function createAgent(body: {
  name: string;
  description: string;
  type: string;
  goal: string;
  prompt: string;
  schedule?: string;
  trigger_type?: string;
}) {
  const res = await fetch("/api/agents", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export async function updateAgent(id: string, body: Record<string, unknown>) {
  const res = await fetch(`/api/agents/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export async function deleteAgent(id: string) {
  const res = await fetch(`/api/agents/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export async function runAgent(id: string) {
  const res = await fetch(`/api/agents/${id}/run`, { method: "POST" });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export async function applyLearning(
  agentId: string,
  learningId: string,
  applied: boolean
) {
  const res = await fetch(`/api/agents/${agentId}/learnings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ learning_id: learningId, applied }),
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}
