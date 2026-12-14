const KEY = "nv-chamber-v1";

export function loadStore() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "null");
    if (parsed) parsed.session = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveStore(state) {
  const { session, ...shared } = state;
  // The secret key lives only as long as the tab.
  sessionStorage.setItem(KEY, JSON.stringify(session));
  localStorage.setItem(KEY, JSON.stringify(shared));
}

export function clearStore() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
}
