export const contributionLevels = [
    "NONE",
    "FIRST_QUARTILE",
    "SECOND_QUARTILE",
    "THIRD_QUARTILE",
    "FOURTH_QUARTILE",
] as const;

export const githubLogin = "nairec";

export interface ContributionCalendar {
    totalContributions: number;
    weeks: {
        contributionDays: {
            date: string;
            weekday: number;
            contributionCount: number;
            contributionLevel: (typeof contributionLevels)[number];
        }[];
    }[];
}
