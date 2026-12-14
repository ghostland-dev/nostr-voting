const BLOCKED = new Set([
  "fuck", "fucking", "fucker", "shit", "bitch", "asshole", "bastard", "cunt", "dick",
  "pussy", "whore", "slut", "retard", "retarded", "fag", "faggot", "nigger", "nigga",
  "kys", "merde", "putain", "pute", "connard", "connasse", "salope", "salop", "encule",
  "enculer", "enculee", "fdp", "ntm", "batard", "batarde", "petasse", "grognasse",
  "salaud", "salaude", "tapette", "negro", "negre", "negress", "bite", "couille",
  "chier", "foutre", "nazi", "nazis",
]);

const THREATS = [
  /i will kill/,
  /kill yourself/,
  /go die/,
  /je vais (te |vous |l[ea] )?tuer/,
  /va crever/,
  /suicide toi/,
  /pose une bombe/,
  /i will bomb/,
];

function normalize(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function blockedText(text) {
  const norm = normalize(text);
  if (!norm.trim()) return false;
  const tokens = norm.split(/[^a-z0-9]+/).filter(Boolean);
  if (tokens.some((token) => BLOCKED.has(token))) return true;
  return THREATS.some((pattern) => pattern.test(norm));
}

export function blockedMessage(parts) {
  if (parts.some((part) => blockedText(part))) {
    return "Insults and dangerous words are not allowed.";
  }
  return "";
}
