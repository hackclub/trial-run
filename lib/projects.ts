export const HUNT_TARGET = 5;

export type Status =
    | "building"
    | "first_review"
    | "rejected"
    | "hunting"
    | "upgrading"
    | "final_review"
    | "approved";

export type Rejection = {
    from: "first_review" | "final_review";
    reason: string;
};

export type Project = {
    id: string;
    name: string;
    description: string;
    status: Status;
    hours: number;
    huntsGiven: number;
    suggestionsReceived: number;
    rejection?: Rejection;
};

const mockProjects: Project[] = [
    { id: "1", name: "Pixel Portfolio", description: "A personal site built in exactly three colors.", status: "building", hours: 4.5, huntsGiven: 0, suggestionsReceived: 0 },
    { id: "2", name: "Retro Recipes", description: "A recipe collection with a chunky, old-school look.", status: "first_review", hours: 8, huntsGiven: 0, suggestionsReceived: 0 },
    {
        id: "3", name: "Color Clock", description: "A clock that changes shade with the time of day.", status: "rejected", hours: 6.5, huntsGiven: 0, suggestionsReceived: 0,
        rejection: { from: "first_review", reason: "The footer uses a fourth color. Keep the whole site to exactly three and resubmit." },
    },
    { id: "4", name: "Tiny Tunes", description: "A mini music player for your favorite playlists.", status: "hunting", hours: 12, huntsGiven: 3, suggestionsReceived: 2 },
    { id: "5", name: "Pocket Planner", description: "A day planner that fits on one screen.", status: "upgrading", hours: 15.5, huntsGiven: 5, suggestionsReceived: 6 },
    { id: "6", name: "Neon Notes", description: "Sticky notes with a glow.", status: "final_review", hours: 21, huntsGiven: 5, suggestionsReceived: 6 },
    {
        id: "7", name: "Glow Gallery", description: "A photo gallery with hover effects.", status: "rejected", hours: 19, huntsGiven: 5, suggestionsReceived: 7,
        rejection: { from: "final_review", reason: "The upgrade changes aren't visible yet. Apply at least a few of the suggestions you liked." },
    },
    { id: "8", name: "Shade Shop", description: "A tiny storefront in three colors.", status: "approved", hours: 24, huntsGiven: 5, suggestionsReceived: 7 },
];

export async function getProjects(): Promise<Project[]> {
    return mockProjects;
}

export async function getProject(
    id: string,
    draft?: { name?: string; description?: string }
): Promise<Project> {
    const found = mockProjects.find((p) => p.id === id);
    if (found) return found;

    return {
        id,
        name: draft?.name?.trim() || "Untitled project",
        description: draft?.description?.trim() || "No description yet.",
        status: "building",
        hours: 0,
        huntsGiven: 0,
        suggestionsReceived: 0,
    };
}