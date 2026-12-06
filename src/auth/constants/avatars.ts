export const AVATAR_IDS = [
  'sprout',
  'sun',
  'wave',
  'butterfly',
  'moon',
] as const;

export type AvatarId = (typeof AVATAR_IDS)[number];
