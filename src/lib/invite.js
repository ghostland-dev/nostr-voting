export function readPollId() {
  const id = new URLSearchParams(window.location.search).get("poll");
  if (!id || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) return null;
  return id;
}

export function writePollId(id) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("poll", id);
  else url.searchParams.delete("poll");
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current !== next) window.history.replaceState(null, "", next);
}

export function pollInviteUrl(id) {
  const url = new URL(window.location.href);
  url.hash = "";
  url.search = "";
  url.searchParams.set("poll", id);
  return url.toString();
}

export async function copyPollInvite(id) {
  const link = pollInviteUrl(id);
  try {
    await navigator.clipboard.writeText(link);
    return { link, copied: true };
  } catch {
    return { link, copied: false };
  }
}
