// Small fetch wrapper: always throws an Error with a readable message.
function formatDetail(detail) {
  if (!detail) return "";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => `${d.field}: ${d.message}`).join("; ");
  return "";
}

export async function api(path, options = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Cannot reach the server. Make sure the backend is running.");
  }
  if (res.status === 204) return null;

  let body = null;
  try {
    body = await res.json();
  } catch {
    // response had no JSON body
  }
  if (!res.ok) {
    throw new Error(formatDetail(body?.detail) || `Request failed (status ${res.status})`);
  }
  return body;
}
