import {
  LuAward,
  LuBookOpen,
  LuCheck,
  LuCircle,
  LuFlame,
  LuHome,
  LuKeyRound,
  LuLink,
  LuPenLine,
  LuStamp,
  LuTrophy,
  LuUsers,
  LuVote,
} from "react-icons/lu";

const GLYPHS = {
  polls: LuHome,
  passport: LuBookOpen,
  board: LuTrophy,
  circle: LuUsers,
  studio: LuPenLine,
  vote: LuVote,
  key: LuKeyRound,
  link: LuLink,
  flame: LuFlame,
  award: LuAward,
  seal: LuStamp,
  check: LuCheck,
  open: LuCircle,
};

export const BADGE_ICONS = {
  "first-seal": "seal",
  regular: "vote",
  watcher: "flame",
  quill: "studio",
  reader: "passport",
  hundred: "award",
};

export function Icon({ name, size = 16 }) {
  const Glyph = GLYPHS[name] || LuCircle;
  return <Glyph size={size} aria-hidden="true" />;
}
