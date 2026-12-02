import type { APIRoute } from "astro";
import {
    githubLogin,
    type ContributionCalendar,
} from "../../types/githubContributions";

const query = `
    query PortfolioContributions($login: String!) {
        user(login: $login) {
            contributionsCollection {
                contributionCalendar {
                    totalContributions
                    weeks {
                        contributionDays {
                            date
                            weekday
                            contributionCount
                            contributionLevel
                        }
                    }
                }
            }
        }
    }
`;

interface GitHubResponse {
    data?: { user: { contributionsCollection: {
        contributionCalendar: ContributionCalendar;
    } } | null };
    errors?: unknown[];
}

function unavailable(status: number) {
    return Response.json(
        { error: "El calendario de GitHub no está disponible." },
        { status, headers: { "Cache-Control": "no-store" } },
    );
}

export const GET: APIRoute = async () => {
    const token = (process.env.GITHUB_TOKEN ??
        (import.meta.env.DEV ? import.meta.env.GITHUB_TOKEN : undefined))?.trim();
    if (!token) return unavailable(503);

    try {
        const response = await fetch("https://api.github.com/graphql", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ query, variables: { login: githubLogin } }),
            signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) return unavailable(502);

        const result: GitHubResponse = await response.json();
        const calendar = result.data?.user?.contributionsCollection?.contributionCalendar;
        if (result.errors?.length || !calendar) return unavailable(502);

        return Response.json(calendar, {
            headers: {
                "Vercel-CDN-Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
            },
        });
    } catch {
        return unavailable(502);
    }
};
