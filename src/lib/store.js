const KEY = "nv-chamber-v1";

export function loadStore() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveStore(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearStore() {
  localStorage.removeItem(KEY);
}
