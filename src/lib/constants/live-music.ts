export const LIVE_MUSIC_WEEKDAY_VALUES = [0, 1, 2, 3, 4, 5, 6] as const;

export const LIVE_MUSIC_WEEKDAY_VALUE_SET = new Set<number>(LIVE_MUSIC_WEEKDAY_VALUES);

export const LIVE_MUSIC_WEEKDAY_LABEL_KEYS = {
  0: "admin.music.weekday.0",
  1: "admin.music.weekday.1",
  2: "admin.music.weekday.2",
  3: "admin.music.weekday.3",
  4: "admin.music.weekday.4",
  5: "admin.music.weekday.5",
  6: "admin.music.weekday.6",
} as const;

export const LIVE_MUSIC_WEEKDAY_OPTIONS = [
  { value: "1", key: LIVE_MUSIC_WEEKDAY_LABEL_KEYS[1] },
  { value: "2", key: LIVE_MUSIC_WEEKDAY_LABEL_KEYS[2] },
  { value: "3", key: LIVE_MUSIC_WEEKDAY_LABEL_KEYS[3] },
  { value: "4", key: LIVE_MUSIC_WEEKDAY_LABEL_KEYS[4] },
  { value: "5", key: LIVE_MUSIC_WEEKDAY_LABEL_KEYS[5] },
  { value: "6", key: LIVE_MUSIC_WEEKDAY_LABEL_KEYS[6] },
  { value: "0", key: LIVE_MUSIC_WEEKDAY_LABEL_KEYS[0] },
] as const;
