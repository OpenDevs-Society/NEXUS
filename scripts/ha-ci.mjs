// CI'da boş bir Home Assistant konteynerini kurar (yalnız geçici test örneği; gerçek kurulum değil).
// verify-real-software.mjs ve store-shots.mjs ortak kullanır.
export const HA = process.env.HA_URL || "http://127.0.0.1:8123";

export async function api(path, { token, method = "GET", body, form } = {}) {
  const res = await fetch(HA + path, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: form ? new URLSearchParams(form) : body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${text.slice(0, 120)}`);
  return text ? JSON.parse(text) : null;
}

export async function onboard() {
  const client = `${HA}/`;
  const { auth_code } = await api("/api/onboarding/users", {
    method: "POST",
    body: {
      client_id: client,
      name: "NEXUS CI",
      username: "nexus",
      password: "nexus-ci-only",
      language: "en",
    },
  });
  const t = await api("/auth/token", {
    method: "POST",
    form: { grant_type: "authorization_code", code: auth_code, client_id: client },
  });
  return t.access_token;
}
