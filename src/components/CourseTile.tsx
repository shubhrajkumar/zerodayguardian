import React from "react";
import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Brain,
  Radar,
  Search,
  ShieldCheck,
  Target,
  TerminalSquare,
} from "lucide-react";

export type CourseTileCourse = {
  title: string;
  topic?: string;
  difficulty?: string;
  color?: string;
  moduleCount?: number;
  filterDifficulty?: string;
};

interface CourseTileProps {
  course: CourseTileCourse;
  className?: string;
}

// Deterministic topic-to-icon mapping. The same topic always resolves to the
// same icon, so a course tile is stable across renders and themes.
const TOPIC_ICONS: Record<string, LucideIcon> = {
  "Web Security": TerminalSquare,
  "Network Security": Radar,
  Cryptography: ShieldCheck,
  Forensics: Search,
  OSINT: Radar,
  "Reverse Engineering": Brain,
  "Cloud Security": ShieldCheck,
  "IoT Security": Target,
  "Social Engineering": Brain,
  "Python for Security": TerminalSquare,
  "Linux Security": TerminalSquare,
  "CTF Preparation": Target,
  "Blue Team": ShieldCheck,
  "Red Team": Target,
  General: BookOpen,
};

const normalizeHex = (value?: string): string => {
  const trimmed = (value || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) return trimmed;
  return "#22d3ee";
};

const levelLabel = (value?: string): string => {
  const normalized = String(value || "").trim();
  if (!normalized) return "";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1).toLowerCase();
};

const CourseTile: React.FC<CourseTileProps> = ({ course, className }) => {
  const color = normalizeHex(course.color);
  const topic = course.topic || "General";
  const Icon = TOPIC_ICONS[topic] || BookOpen;
  const chipLabel = course.filterDifficulty || levelLabel(course.difficulty);

  return (
    <div
      className={`relative h-40 overflow-hidden border-b border-white/8 ${className || ""}`}
      style={{
        backgroundColor: "#0a1018",
        backgroundImage: `linear-gradient(135deg, ${color}24 0%, transparent 58%), radial-gradient(circle at 78% 24%, ${color}30 0%, transparent 34%)`,
      }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(120deg,transparent_0%,rgba(255,255,255,0.06)_48%,transparent_100%)] opacity-0 transition duration-300 group-hover:opacity-100" />
      <div className="absolute right-5 top-5 opacity-25" aria-hidden="true">
        <Icon className="h-16 w-16" style={{ color }} />
      </div>
      <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3">
        <span className="rounded-full border border-slate-600/70 bg-black/35 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-200">
          {chipLabel}
        </span>
        <span className="terminal-font text-[10px] uppercase tracking-[0.18em] text-slate-300/85">
          {topic}
        </span>
      </div>
    </div>
  );
};

export default CourseTile;
