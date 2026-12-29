export const HUNT = {
    give: 3,
    receive: 2,
    creditCap: 4,
    skipStreak: 3,
    textMin: 30,
    textMax: 500,
} as const;

export const HUNTABLE_STATUSES = ["hunting", "upgrading", "final_review", "approved"] as const;