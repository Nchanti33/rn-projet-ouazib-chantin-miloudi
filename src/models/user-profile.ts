import type { Stats } from './stats';

export type UserProfile = {
  id: string;
  username: string;
  email: string;
  totalXp: number;
  stats: Stats;
  bio?: string;
  createdAt: string;
};

export function getLevel(totalXp: number): number {
  return Math.floor(totalXp / 500) + 1;
}

export function getLevelProgress(totalXp: number): number {
  const xpInCurrentLevel = totalXp % 500;
  return xpInCurrentLevel / 500;
}

export function getXpToNextLevel(totalXp: number): number {
  return 500 - (totalXp % 500);
}
