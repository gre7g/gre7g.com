import { STORIES, Story } from "./story_data";

interface StorySave {
    vote: "liked" | "loved" | "no_vote" | "disliked";
    notes: string;
    read: boolean[];
}

interface PatreonSave {
    filter: boolean;
    read: boolean;
    unread: boolean;
    incomplete: boolean;
    liked: boolean;
    loved: boolean;
    no_vote: boolean;
    disliked: boolean;
    stories: Record<string, StorySave>;
}

export class Patreon {
    saved: PatreonSave;

    constructor() {
        this.saved = {
            filter: false,
            read: true,
            unread: true,
            incomplete: true,
            liked: true,
            loved: true,
            no_vote: true,
            disliked: true,
            stories: {},
        };
    }

    /**
     * Classify a story as "read" (all chapters read), "incomplete" (some chapters read), or "unread" (no chapters
     * read).
     *
     * @param num_links     Number of chapters in the story
     * @param read          Whether chapters have been read (unlisted chapters are considered unread)
     */
    private get_story_state(num_links: number, read: boolean[]): "read" | "incomplete" | "unread" {
        const read_count = read.filter(Boolean).length;
        if (read_count === 0) return "unread";
        if (read_count === num_links) return "read";
        return "incomplete";
    }

    get_filtered_stories(): Story[] {
        let stories: Story[] = [];
        for (const story of STORIES) {
            const state = this.get_story_state(story.links.length, this.saved.stories[story.path]?.read ?? []);
            const state_included = this.saved[state];
            const vote_included = this.saved[this.saved.stories[story.path]?.vote ?? "no_vote"];
            if (state_included && vote_included) {
                stories.push(story);
            }
        }
        return stories;
    }
}
