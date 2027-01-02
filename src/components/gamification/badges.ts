export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: string;
}

export const CYBERSECURITY_BADGES: Badge[] = [
  {
    id: "streak-master",
    name: "Streak Master",
    description: "Kept a seven-day learning streak alive.",
    icon: "🔥",
    requirement: "7-day learning streak",
  },
  {
    id: "xp-legend",
    name: "XP Legend",
    description: "Reached level 10 through consistent practice.",
    icon: "⭐",
    requirement: "Reach level 10",
  },
];
