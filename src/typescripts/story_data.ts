export interface Story {
    title: string;
    icon: string;
    path: string;
    links: { url: string; title: string }[];
}

export const STORIES: Story[] = [
    {
        title: "My thoughts on AI",
        icon: "",
        path: "/patreon/ai-thoughts",
        links: [{ url: "https://www.patreon.com/goataroo/posts/ai-thoughts-179557817", title: "AI Thoughts" }],
    },

    {
        title: "Dasu and Molli make a living of robbing vending machines",
        icon: "",
        path: "/patreon/vending-machine",
        links: [{ url: "https://www.patreon.com/goataroo/posts/vending-machine-172841813", title: "Vending Machine" }],
    },

    {
        title: "Sarsuk doesn't work here anymore",
        icon: "s43",
        path: "/patreon/return-to-reaper",
        links: [
            {
                url: "https://www.patreon.com/goataroo/posts/return-to-reaper-171409377",
                title: "Return to the Harvest Reaper",
            },
        ],
    },

    {
        title: "Human waking up in space",
        icon: "",
        path: "/patreon/just-five-more-days",
        links: [{ url: "https://www.patreon.com/posts/just-five-more-153615118", title: "Just Five More Days" }],
    },

    {
        title: "Giant robots in HC",
        icon: "s53",
        path: "/patreon/mecha-skirmish",
        links: [
            { url: "https://www.patreon.com/posts/mecha-skirmish-1-129936776", title: "Mecha Skirmish 1" },
            { url: "https://www.patreon.com/posts/mecha-skirmish-2-131030804", title: "Mecha Skirmish 2" },
            { url: "https://www.patreon.com/posts/mecha-skirmish-3-131866269", title: "Mecha Skirmish 3" },
            { url: "https://www.patreon.com/posts/mecha-skirmish-4-132516372", title: "Mecha Skirmish 4" },
            { url: "https://www.patreon.com/posts/mecha-skirmish-144319987", title: "Mecha Skirmish (revised)" },
        ],
    },

    {
        title: "What if krakun were enslaved to geroo somehow?",
        icon: "",
        path: "/patreon/civilization",
        links: [{ url: "https://www.patreon.com/posts/civilization-1-123197547", title: "Civilization 1" }],
    },

    {
        title: "On Krakuntec, many of the NPCs in your MMORPG are played by real people",
        icon: "",
        path: "/patreon/npc",
        links: [
            { url: "https://www.patreon.com/posts/npc-1-121829245", title: "NPC 1" },
            { url: "https://www.patreon.com/posts/npc-2-122161340", title: "NPC 2" },
        ],
    },

    {
        title: "A reverse isekai about a kobold",
        icon: "",
        path: "/patreon/kobold-isekai",
        links: [
            { url: "https://www.patreon.com/posts/kobold-isekai-1-121007832", title: "Kobold Isekai 1" },
            { url: "https://www.patreon.com/posts/kobold-isekai-2-121311375", title: "Kobold Isekai 2" },
            { url: "https://www.patreon.com/posts/kobold-isekai-3-121378473", title: "Kobold Isekai 3" },
        ],
    },

    {
        title: "A short story for the second anthology about an accidental adoption",
        icon: "s23",
        path: "/patreon/accidental-adoption",
        links: [{ url: "https://www.patreon.com/posts/fayed-1-120349063", title: "Fayed 1" }],
    },

    {
        title: `Drafts, experiments, and whole scenes that landed on the cutting room floor for 
<a href="/shop/books/nobody-left-behind" class="internal"><i>Nobody Left Behind</i></a>`,
        icon: "s43",
        path: "/patreon/nobody-left-behind",
        links: [
            { url: "https://www.patreon.com/posts/sarsuk-1-114598922", title: "Sarsuk 1" },
            { url: "https://www.patreon.com/posts/sarsuk-1-1-118329029", title: "Sarsuk 1.1" },
            { url: "https://www.patreon.com/posts/sarsuk-1-2-118477196", title: "Sarsuk 1.2" },
            { url: "https://www.patreon.com/posts/sarsuk-2-115192101", title: "Sarsuk 2" },
            { url: "https://www.patreon.com/posts/sarsuk-3-115254907", title: "Sarsuk 3" },
            { url: "https://www.patreon.com/posts/sarsuk-4-115730040", title: "Sarsuk 4" },
            { url: "https://www.patreon.com/posts/sarsuk-5-115966188", title: "Sarsuk 5" },
            { url: "https://www.patreon.com/posts/sarsuk-6-116344046", title: "Sarsuk 6" },
            { url: "https://www.patreon.com/posts/sarsuk-6-1-119732966", title: "Sarsuk 6.1" },
            { url: "https://www.patreon.com/posts/sarsuk-7-116480430", title: "Sarsuk 7" },
            { url: "https://www.patreon.com/posts/sarsuk-8-116960974", title: "Sarsuk 8" },
            { url: "https://www.patreon.com/posts/sarsuk-9-117102622", title: "Sarsuk 9" },
            { url: "https://www.patreon.com/posts/sarsuk-10-117168292", title: "Sarsuk 10" },
            { url: "https://www.patreon.com/posts/sarsuk-11-117924419", title: "Sarsuk 11" },
            { url: "https://www.patreon.com/posts/sarsuk-12-117994274", title: "Sarsuk 12" },
            { url: "https://www.patreon.com/posts/sarsuk-13-118506127", title: "Sarsuk 13" },
            { url: "https://www.patreon.com/posts/sarsuk-14-118575234", title: "Sarsuk 14" },
            { url: "https://www.patreon.com/posts/sarsuk-15-118688538", title: "Sarsuk 15" },
            { url: "https://www.patreon.com/posts/sarsuk-16-118735748", title: "Sarsuk 16" },
            { url: "https://www.patreon.com/posts/sarsuk-24-118921283", title: "Sarsuk 24" },
            { url: "https://www.patreon.com/posts/sarsuk-25-118977927", title: "Sarsuk 25" },
            { url: "https://www.patreon.com/posts/nobody-left-1-122941651", title: "Nobody Left Behind 1" },
            { url: "https://www.patreon.com/posts/nobody-left-2-122944298", title: "Nobody Left Behind 2" },
            { url: "https://www.patreon.com/posts/nobody-left-3-123489261", title: "Nobody Left Behind 3" },
            { url: "https://www.patreon.com/posts/nobody-left-4-123941262", title: "Nobody Left Behind 4" },
            { url: "https://www.patreon.com/posts/nobody-left-5-123993768", title: "Nobody Left Behind 5" },
            { url: "https://www.patreon.com/posts/nobody-left-6-124926943", title: "Nobody Left Behind 6" },
            { url: "https://www.patreon.com/posts/nobody-left-7-124987775", title: "Nobody Left Behind 7" },
            { url: "https://www.patreon.com/posts/nobody-left-7-5-146670364", title: "Nobody Left Behind 7.5" },
            { url: "https://www.patreon.com/posts/nobody-left-8-125005209", title: "Nobody Left Behind 8" },
            { url: "https://www.patreon.com/posts/nobody-left-9-125551653", title: "Nobody Left Behind 9" },
            { url: "https://www.patreon.com/posts/nobody-left-10-125928799", title: "Nobody Left Behind 10" },
            { url: "https://www.patreon.com/posts/nobody-left-11-126025131", title: "Nobody Left Behind 11" },
            { url: "https://www.patreon.com/posts/nobody-left-12-126093948", title: "Nobody Left Behind 12" },
            { url: "https://www.patreon.com/posts/nobody-left-13-126509953", title: "Nobody Left Behind 13" },
            { url: "https://www.patreon.com/posts/nobody-14-126569105", title: "Nobody Left Behind 14" },
            { url: "https://www.patreon.com/posts/nobody-left-15-127077693", title: "Nobody Left Behind 15" },
            { url: "https://www.patreon.com/posts/nobody-left-16-128580290", title: "Nobody Left Behind 16" },
            { url: "https://www.patreon.com/posts/nobody-left-17-146813931", title: "Nobody Left Behind 17" },
            { url: "https://www.patreon.com/posts/nobody-left-18-146871748", title: "Nobody Left Behind 18" },
            { url: "https://www.patreon.com/posts/nobody-left-19-147025729", title: "Nobody Left Behind 19" },
            { url: "https://www.patreon.com/posts/nobody-left-20-147044101", title: "Nobody Left Behind 20" },
            { url: "https://www.patreon.com/posts/nobody-left-21-147110332", title: "Nobody Left Behind 21" },
            { url: "https://www.patreon.com/posts/nobody-left-1-147339628", title: "Nobody Left Behind (draft 1)" },
            { url: "https://www.patreon.com/posts/edits-154365776", title: "Edits" },
            { url: "https://www.patreon.com/posts/nobody-3a-155969783", title: "Nobody 3a" },
            { url: "https://www.patreon.com/posts/nobody-3b-156599473", title: "Nobody 3b" },
            { url: "https://www.patreon.com/posts/nobody-left-157075176", title: "Nobody 3c" },
            { url: "https://www.patreon.com/posts/nobody-4a-157440112", title: "Nobody 4a" },
            { url: "https://www.patreon.com/posts/nobody-left-beta-159243832", title: "Nobody Left Behind (beta)" },
            { url: "https://www.patreon.com/posts/nobody-159728134", title: "Nobody Illustrations" },
        ],
    },

    {
        title: "A gateship operated by clones",
        icon: "",
        path: "/patreon/cloned-workforce",
        links: [
            { url: "https://www.patreon.com/posts/cloned-workforce-113260480", title: "Cloned Workforce 1" },
            { url: "https://www.patreon.com/posts/cloned-workforce-113714027", title: "Cloned Workforce 2" },
        ],
    },

    {
        title: "AI on Krakuntec",
        icon: "",
        path: "/patreon/krakuntec-ai",
        links: [{ url: "https://www.patreon.com/posts/if-this-then-1-108769210", title: "If This Then That 1" }],
    },

    {
        icon: "s43",
        path: "/patreon/headshots",
        title: `What kind of job can you get when you have no body? Be a bartender! This scene ended up in
<a href="/shop/books/nobody-left-behind" class="internal"><i>Nobody Left Behind</i></a>`,
        links: [{ url: "https://www.patreon.com/posts/headshots-1-92192653", title: "Headshots 1" }],
    },

    {
        title: "Under One Sky videogame",
        icon: "s63",
        path: "/patreon/under-one-sky",
        links: [
            {
                url: "https://www.patreon.com/posts/hayven-celestia-91115542",
                title: "Hayven Celestia: Under One Sky — out now!",
            },
        ],
    },

    {
        title: "A krakun commissioner who's deathly afraid of geroo",
        icon: "",
        path: "/patreon/bribe",
        links: [{ url: "https://www.patreon.com/posts/bribe-1-87299842", title: "Bribe 1" }],
    },

    {
        title: "Example start for a buddy's scifi novel",
        icon: "",
        path: "/patreon/systems-edge",
        links: [{ url: "https://www.patreon.com/posts/systems-edge-86014655", title: "System's Edge" }],
    },

    {
        title: "An experimental story about a trans-masc lio with a sexual dysfunction",
        icon: "",
        path: "/patreon/abducted",
        links: [
            { url: "https://www.patreon.com/posts/abducted-1-85710884", title: "Abducted 1" },
            { url: "https://www.patreon.com/posts/abducted-2-85849249", title: "Abducted 2" },
        ],
    },

    {
        title: "Poor, unfortunate anup is named the captain of a ringel ship",
        icon: "",
        path: "/patreon/captain-nakia",
        links: [
            { url: "https://www.patreon.com/posts/captain-nakia-1-83338063", title: "Captain Nakia 1" },
            { url: "https://www.patreon.com/posts/captain-nakia-2-84058387", title: "Captain Nakia 2" },
        ],
    },

    {
        title: "What if Tish and the gang lived on medieval Gerootec?",
        icon: "s52",
        path: "/patreon/tish-of-arc",
        links: [{ url: "https://www.patreon.com/posts/tish-of-arc-82667532", title: "Tish of Arc" }],
    },

    {
        title: "What if an accident marooned the WF2 in Earth's orbit?",
        icon: "s12",
        path: "/patreon/diplomatic-au",
        links: [{ url: "https://www.patreon.com/posts/diplomatic-au-81909350", title: "Diplomatic AU" }],
    },

    {
        title: "What if Sarsuk befriended Pokokuro, ever so briefly",
        icon: "s43",
        path: "/patreon/invisibility",
        links: [{ url: "https://www.patreon.com/posts/invisibility-80041897", title: "Invisibility" }],
    },

    {
        title: "What's in Sarsuk's closet?",
        icon: "s13",
        path: "/patreon/little-friend",
        links: [{ url: "https://www.patreon.com/posts/little-friend-1-79920040", title: "Little Friend 1" }],
    },

    {
        title: "Meeting up with a long cold ship",
        icon: "",
        path: "/patreon/rendezvous",
        links: [
            { url: "https://www.patreon.com/posts/rendezvous-1-77438680", title: "Rendezvous 1" },
            { url: "https://www.patreon.com/posts/rendezvous-2-77592056", title: "The Rendezvous 2" },
        ],
    },

    {
        title: "Gert introduces some of his ringel friends to play a D&D game",
        icon: "s22",
        path: "/patreon/d-and-d",
        links: [
            { url: "https://www.patreon.com/posts/d-d-game-1-77285394", title: "D&D Game 1" },
            { url: "https://www.patreon.com/posts/d-d-2-77803127", title: "D&D 2" },
        ],
    },

    {
        title: "What if Gert was accidentally named as Sarsuk's replacement?",
        icon: "s22",
        path: "/patreon/commissioner-gert",
        links: [
            { url: "https://www.patreon.com/posts/commissioner-1-74916497", title: "Commissioner Gert 1" },
            { url: "https://www.patreon.com/posts/commissioner-2-79618493", title: "Commissioner Gert 2" },
        ],
    },

    {
        title: "Would you sneak away inside a giant creature's mouth?",
        icon: "",
        path: "/patreon/vore",
        links: [
            { url: "https://www.patreon.com/posts/vore-1-71808812", title: "Vore 1" },
            { url: "https://www.patreon.com/posts/vore-2-76929296", title: "Vore 2" },
        ],
    },

    {
        title: "What if the krakun were all the geordian's fault?",
        icon: "",
        path: "/patreon/encounter",
        links: [
            { url: "https://www.patreon.com/posts/encounter-1-70949289", title: "Encounter 1" },
            { url: "https://www.patreon.com/posts/encounter-1a-71281739", title: "Encounter 1a" },
        ],
    },

    {
        title: "An editorial on why I write what I write",
        icon: "",
        path: "/patreon/grimdark",
        links: [{ url: "https://www.patreon.com/posts/utopia-dystopia-70849646", title: "Utopia/Dystopia/Grimdark" }],
    },

    {
        title: "Could mysa perform surgery on a krakun?",
        icon: "s23",
        path: "/patreon/surgery",
        links: [{ url: "https://www.patreon.com/posts/mysa-krakun-1-70721667", title: "Mysa/Krakun 1" }],
    },

    {
        title: "Tish asks Suni a monster of a favor",
        icon: "s13",
        path: "/patreon/big-favor",
        links: [{ url: "https://www.patreon.com/posts/big-favor-1-70527811", title: "A Big Favor 1" }],
    },

    {
        title: "Some of the nastiest, most vile pornography ever created on Anuptec",
        icon: "",
        path: "/patreon/hand-holding",
        links: [{ url: "https://www.patreon.com/posts/sikahn-mor-1-70360111", title: "Sikahn & Mór 1" }],
    },

    {
        title: `A scene that made it into, but was ultimately cut from 
<a href="/shop/books/nobody-left-behind" class="internal"><i>Nobody Left Behind</i></a>`,
        icon: "s43",
        path: "/patreon/nyakkat",
        links: [{ url: "https://www.patreon.com/posts/nyakkat-69867056", title: "Nyakkat" }],
    },

    {
        title: "What happens when the couple are the last to notice that they like each other?",
        icon: "",
        path: "/patreon/hatred",
        links: [
            { url: "https://www.patreon.com/posts/hatred-1-69772626", title: "Hatred 1" },
            { url: "https://www.patreon.com/posts/hatred-2-82256557", title: "Hatred 2" },
        ],
    },

    {
        title: "What if Kanti and Gert met when Kanti was training to become an engineer?",
        icon: "s13",
        path: "/patreon/kanti-and-gert",
        links: [{ url: "https://www.patreon.com/posts/kanti-gert-1-69678198", title: "Kanti & Gert 1" }],
    },

    {
        title: "Jakari, everything you know is a lie!",
        icon: "s12",
        path: "/patreon/creepypasta",
        links: [
            { url: "https://www.patreon.com/posts/creepypasta-1-69519122", title: "Creepypasta 1" },
            { url: "https://www.patreon.com/posts/creepypasta-2-69627200", title: "Creepypasta 2" },
        ],
    },

    {
        title: "A contrived attempt to bring very different stories together",
        icon: "s72",
        path: "/patreon/anniversary-party",
        links: [
            { url: "https://www.patreon.com/posts/anniversary-1-68715600", title: "Anniversary Party 1" },
            { url: "https://www.patreon.com/posts/anniversary-2-68763655", title: "Anniversary Party 2" },
        ],
    },

    {
        title: "Poor Lua is in way over her head",
        icon: "s43",
        path: "/patreon/surprise-inspection",
        links: [{ url: "https://www.patreon.com/posts/sfi-1-68254217", title: "SFI 1" }],
    },

    {
        title: "Trying a different sort of fable",
        icon: "",
        path: "/patreon/red-riding-wolf",
        links: [
            { url: "https://www.patreon.com/posts/little-red-wolf-67660642", title: "Little Red Riding Wolf 1" },
            { url: "https://www.patreon.com/posts/little-red-wolf-67747636", title: "Little Red Riding Wolf 2" },
        ],
    },

    {
        title: "Sarsuk gets a creepy offer before his execution",
        icon: "s43",
        path: "/patreon/transferred",
        links: [
            { url: "https://www.patreon.com/posts/transferred-1-67391603", title: "Transferred 1" },
            { url: "https://www.patreon.com/posts/transferred-2-67652063", title: "Transferred 2" },
            { url: "https://www.patreon.com/posts/transferred-3-69816925", title: "Transferred 3" },
        ],
    },

    {
        title: "Can you escape from the happiest place in the galaxy?",
        icon: "",
        path: "/patreon/happiest-place",
        links: [{ url: "https://www.patreon.com/posts/happiest-place-1-67299275", title: "Happiest Place 1" }],
    },

    {
        title: "Just a silly one-off",
        icon: "s22",
        path: "/patreon/gert-meets-sarsuks-head",
        links: [
            { url: "https://www.patreon.com/posts/gert-sarsuks-67168026", title: "Gert/Sarsuk's Head" },
            { url: "https://www.patreon.com/posts/gert-sarsuks-2-67269053", title: "Gert/Sarsuk's Head 2" },
        ],
    },

    {
        title: "What happens when a minotaur makes an undead buddy?",
        icon: "",
        path: "/patreon/brick-and-mortar",
        links: [
            { url: "https://www.patreon.com/posts/brick-mortar-ver-66988917", title: "Brick & Mortar (ver 4.1)" },
            { url: "https://www.patreon.com/posts/brick-mortar-2-68042488", title: "Brick & Mortar 2" },
            { url: "https://www.patreon.com/posts/brick-mortar-3-68669680", title: "Brick & Mortar 3" },
            { url: "https://www.patreon.com/posts/brick-mortar-4-68925722", title: "Brick & Mortar 4" },
            { url: "https://www.patreon.com/posts/brick-mortar-5-69019565", title: "Brick & Mortar 5" },
        ],
    },

    {
        title: "A krakun gold rush",
        icon: "",
        path: "/patreon/long-haul",
        links: [
            { url: "https://www.patreon.com/posts/long-haul-1-65933976", title: "Long Haul 1" },
            { url: "https://www.patreon.com/posts/long-haul-2-66226874", title: "Long Haul 2" },
        ],
    },

    {
        title: "A mysa infestation aboard a geroo slave ship",
        icon: "s23",
        path: "/patreon/mysa-problem",
        links: [
            { url: "https://www.patreon.com/posts/mysa-problem-1-65113096", title: "Mysa Problem 1" },
            { url: "https://www.patreon.com/posts/mysa-problem-2-65315932", title: "Mysa Problem 2" },
            { url: "https://www.patreon.com/posts/mysa-problem-3-65359820", title: "Mysa Problem 3" },
            { url: "https://www.patreon.com/posts/mysa-problem-4-65559450", title: "Mysa Problem 4" },
        ],
    },

    {
        title: "In an AU, Commissioner Sarsuk escapes the authorities and hides out aboard the WF2",
        icon: "s43",
        path: "/patreon/on-the-lam",
        links: [
            { url: "https://www.patreon.com/posts/on-lam-1-64858203", title: "On the Lam 1" },
            { url: "https://www.patreon.com/posts/on-lam-2-64870533", title: "On the Lam 2" },
            { url: "https://www.patreon.com/posts/on-lam-3-64981015", title: "On the Lam 3" },
        ],
    },

    {
        title: "How does a twosome become a threesome on Montrosetec?",
        icon: "s73",
        path: "/patreon/movie-date",
        links: [
            { url: "https://www.patreon.com/posts/movie-date-1-64682967", title: "Movie Date 1" },
            { url: "https://www.patreon.com/posts/movie-date-2-64776382", title: "Movie Date 2" },
        ],
    },

    {
        title: "What would life on a skeleton crew be like?",
        icon: "",
        path: "/patreon/actual-skeleton-crew",
        links: [{ url: "https://www.patreon.com/posts/skeleton-crew-1-64450241", title: "The Skeleton Crew 1" }],
    },

    {
        title: "Before <i>Long Way Home,</i>&nbsp;when Irna was created",
        icon: "",
        path: "/patreon/irna",
        links: [{ url: "https://www.patreon.com/posts/irna-1-63393742", title: "Irna 1" }],
    },

    {
        title: "A choose-your-own-adventure... with bears!",
        icon: "s83",
        path: "/patreon/bears-and-bravery",
        links: [
            {
                url: "https://www.patreon.com/posts/bears-bravery-1-63090686",
                title: "Bears & Bravery (story poll #1)",
            },
            {
                url: "https://www.patreon.com/posts/bears-and-scene-63414894",
                title: "Bears and Bravery (scene 1 & poll 2)",
            },
            {
                url: "https://www.patreon.com/posts/bears-and-scene-63723297",
                title: "Bears and Bravery (scene 2, poll 3)",
            },
            {
                url: "https://www.patreon.com/posts/bears-and-scene-64148905",
                title: "Bears and Bravery (scene 3, poll 4)",
            },
            { url: "https://www.patreon.com/posts/bears-and-scene-64441070", title: "Bears and Bravery (scene 4)" },
        ],
    },

    {
        title: "Back when Commissioner Sarsuk commanded a fleet of ringel ships",
        icon: "s43",
        path: "/patreon/sarsuks-disease",
        links: [{ url: "https://www.patreon.com/posts/sarsuks-disease-62716317", title: "Sarsuk's Disease 1" }],
    },

    {
        title: "What if not everyone Jungo knew from New Gerootec was dead?",
        icon: "s33",
        path: "/patreon/jungo",
        links: [
            { url: "https://www.patreon.com/posts/jungo-1-62625411", title: "Jungo 1" },
            { url: "https://www.patreon.com/posts/jungo-2-62669420", title: "Jungo 2" },
        ],
    },

    {
        title: "A totally non-canon story about Gert",
        icon: "s22",
        path: "/patreon/gert",
        links: [
            { url: "https://www.patreon.com/posts/gert-1-62365261", title: "Gert 1" },
            { url: "https://www.patreon.com/posts/gert-2-62533217", title: "Gert 2" },
        ],
    },

    {
        title: "Artwork we commissioned",
        icon: "s82",
        path: "/patreon/rafe",
        links: [{ url: "https://www.patreon.com/posts/rafe-as-badger-62175414", title: "Rafe as a Badger" }],
    },

    {
        title: "A derelict in deep space? What will they find aboard it?",
        icon: "",
        path: "/patreon/derelict",
        links: [
            { url: "https://www.patreon.com/posts/derelict-1-61833604", title: "Derelict 1" },
            { url: "https://www.patreon.com/posts/derelict-2-63201605", title: "Derelict 2" },
            { url: "https://www.patreon.com/posts/derelict-3-66317119", title: "Derelict 3" },
        ],
    },

    {
        title: "Some closure for Kanti and Buito",
        icon: "s13",
        path: "/patreon/kanti-and-buito",
        links: [{ url: "https://www.patreon.com/posts/buito-61702886", title: "Buito" }],
    },

    {
        title: "Fanfic of RoyalGuard by LotusSasha (Twitter)",
        icon: "",
        path: "/patreon/lionesses",
        links: [
            { url: "https://www.patreon.com/posts/lionesses-1-61558242", title: "Lionesses 1" },
            { url: "https://www.patreon.com/posts/lionesses-2-61637142", title: "Lionesses 2" },
        ],
    },

    {
        title: "What if Tarzan was a girl and the gorillas were orcs?",
        icon: "",
        path: "/patreon/tarzan",
        links: [{ url: "https://www.patreon.com/posts/orc-1-61394726", title: "Orc 1" }],
    },

    {
        title: "Illustrated scene of Tesko and Amara kissing",
        icon: "s42",
        path: "/patreon/tesko-and-amara",
        links: [
            {
                url: "https://www.patreon.com/posts/i-saw-tesko-mar-60642156",
                title: "𝆕 I saw Tesko kissing A-mar-a... 𝅗𝅥",
            },
        ],
    },

    {
        title: "What happens to Kanti and the crew when Commissioner Sarsuk goes to prison?",
        icon: "s13",
        path: "/patreon/new-tenant",
        links: [
            { url: "https://www.patreon.com/posts/new-tenant-1-60447308", title: "New Tenant 1" },
            { url: "https://www.patreon.com/posts/new-tenant-2-60488928", title: "New Tenant 2" },
            { url: "https://www.patreon.com/posts/new-tenant-3-159990308", title: "New Tenant 3" },
            { url: "https://www.patreon.com/goataroo/posts/new-tenant-1-161636355", title: "New Tenant 1" },
        ],
    },

    {
        title: "After growing up among geroo, Py is returned to ringel society",
        icon: "",
        path: "/patreon/py",
        links: [
            { url: "https://www.patreon.com/posts/return-home-1-60371468", title: "Return Home 1" },
            { url: "https://www.patreon.com/posts/return-home-2-60398514", title: "Return Home 2" },
            { url: "https://www.patreon.com/posts/return-home-3-60531346", title: "Return Home 3" },
            { url: "https://www.patreon.com/posts/return-home-4-60576956", title: "Return Home 4" },
        ],
    },

    {
        title: "Through the Rift: A human who falls into an HC world",
        icon: "s62",
        path: "/patreon/through-the-rift",
        links: [
            { url: "https://www.patreon.com/posts/through-rift-1-60278450", title: "Through the Rift 1" },
            { url: "https://www.patreon.com/posts/through-rift-2-60302079", title: "Through the Rift 2" },
            { url: "https://www.patreon.com/posts/through-rift-3-60341829", title: "Through the Rift 3" },
            { url: "https://www.patreon.com/posts/through-rift-4-62175544", title: "Through the Rift 4" },
            { url: "https://www.patreon.com/posts/through-rift-5-62795228", title: "Through the Rift 5" },
            { url: "https://www.patreon.com/posts/through-rift-6-62795430", title: "Through the Rift 6" },
            { url: "https://www.patreon.com/posts/through-rift-7-64929471", title: "Through the Rift 7" },
            { url: "https://www.patreon.com/posts/through-rift-8-66462673", title: "Through the Rift 8" },
        ],
    },

    {
        title: "Saina swapped into Kanti's body",
        icon: "s13",
        path: "/patreon/saina-and-kanti",
        links: [{ url: "https://www.patreon.com/posts/saina-1-60238364", title: "Saina 1" }],
    },

    {
        title: "A transformation bit in first person",
        icon: "",
        path: "/patreon/dream",
        links: [{ url: "https://www.patreon.com/posts/dream-1-60106096", title: "Dream 1" }],
    },

    {
        title: `About the <i>Fair Trade</i> Audiobook which has since been
<a href="/shop/books/fair-trade/audiobook" class="internal">released</a>`,
        icon: "s13",
        path: "/patreon/fair-trade",
        links: [
            { url: "https://www.patreon.com/posts/fair-trade-58228635", title: "Fair Trade Audiobook" },
            { url: "https://www.patreon.com/posts/sourang-names-59234545", title: "Sourang Names" },
        ],
    },

    {
        title: `Some goodies for <a href="/shop/books/long-way-home" class="internal"><i>Long Way Home</i></a>`,
        icon: "s33",
        path: "/patreon/long-way-home-misc",
        links: [
            { url: "https://www.patreon.com/posts/jungo-drawing-58228476", title: "Jungo (drawing)" },
            {
                url: "https://www.patreon.com/posts/long-way-home-59611692",
                title: "<i>Long Way Home</i> Audiobook Sample",
            },
        ],
    },

    {
        title: "Kanti: Some smutty pairings",
        icon: "s13",
        path: "/patreon/kanti-smut",
        links: [
            { url: "https://www.patreon.com/posts/kanti-suni-1-56926087", title: "Kanti/Suni 1" },
            { url: "https://www.patreon.com/posts/kanti-suni-2-56926300", title: "Kanti/Suni 2" },
            { url: "https://www.patreon.com/posts/kanti-chendra-1-56966137", title: "Kanti/Chendra 1" },
            { url: "https://www.patreon.com/posts/kanti-chendra-2-57014398", title: "Kanti/Chendra 2" },
            { url: "https://www.patreon.com/posts/kanti-chendra-3-57014521", title: "Kanti/Chendra 3" },
        ],
    },

    {
        title: "An homage to <i>The Weight</i>&nbsp;from The Band",
        icon: "",
        path: "/patreon/the-weight",
        links: [{ url: "https://www.patreon.com/posts/weight-1-56629119", title: "The Weight 1" }],
    },

    {
        title: "Gert, Inzari, and Styx go on a little shopping trip",
        icon: "s22",
        path: "/patreon/shopping-trip",
        links: [
            { url: "https://www.patreon.com/posts/shopping-trip-1-56577044", title: "Shopping Trip 1" },
            { url: "https://www.patreon.com/posts/shopping-trip-1-56655878", title: "Shopping Trip 1 Audio" },
            { url: "https://www.patreon.com/posts/shopping-trip-2-57057562", title: "Shopping Trip 2" },
            { url: "https://www.patreon.com/posts/shopping-trip-3-57207016", title: "Shopping Trip 3" },
        ],
    },

    {
        title: "Just a tree kangaroo plushie that I kit-bashed into a geroo",
        icon: "",
        path: "/patreon/ganz",
        links: [{ url: "https://www.patreon.com/posts/meet-ganz-55849872", title: "Meet Ganz" }],
    },

    {
        title: "What could be more romantic than a ringel in love?",
        icon: "",
        path: "/patreon/cheese-sandwich",
        links: [{ url: "https://www.patreon.com/posts/cheese-sandwich-55188334", title: "Cheese Sandwich 1" }],
    },

    {
        title: "Girl gets transformed into a jackal story",
        icon: "",
        path: "/patreon/yogurt",
        links: [{ url: "https://www.patreon.com/posts/yogurt-1-54770102", title: "Yogurt 1" }],
    },

    {
        title: "Ringeltec's Got Talent!",
        icon: "",
        path: "/patreon/talent",
        links: [
            { url: "https://www.patreon.com/posts/talent-54158755", title: "Talent" },
            { url: "https://www.patreon.com/posts/talent-2-55265259", title: "Talent 2" },
        ],
    },

    {
        title: `Since release audiobook for <a href="/shop/books/small-world/audiobook"><i>Small World</i></a>`,
        icon: "s13",
        path: "/patreon/small-world",
        links: [{ url: "https://www.patreon.com/posts/small-world-54096988", title: "Small World Audiobook Sample" }],
    },

    {
        title: `How did Sarsuk lose his virginity? Which has since been rolled into
<a href="/shop/books/nobody-left-behind" class="internal"><i>Nobody Left Behind</i></a>`,
        icon: "s43",
        path: "/patreon/sarsuks-virginity",
        links: [
            { url: "https://www.patreon.com/posts/sarsuks-pity-1-52903431", title: "Sarsuk's Pity Date 1" },
            { url: "https://www.patreon.com/posts/sarsuks-pity-2-52973538", title: "Sarsuk's Pity Date 2" },
        ],
    },

    {
        title: "Tick Tock: A questionable business arrangement",
        icon: "",
        path: "/patreon/tick-tock",
        links: [
            { url: "https://www.patreon.com/posts/tick-tock-1-51658566", title: "Tick Tock 1" },
            { url: "https://www.patreon.com/posts/tick-tock-2-67058627", title: "Tick Tock 2" },
            { url: "https://www.patreon.com/posts/tick-tock-3-67109439", title: "Tick Tock 3" },
        ],
    },

    {
        title: "Can Captain Arge and his crew of junkrats repel boarders?",
        icon: "",
        path: "/patreon/home-alone",
        links: [
            { url: "https://www.patreon.com/posts/home-alone-1-51607458", title: "Home Alone 1" },
            { url: "https://www.patreon.com/posts/home-alone-2-59777469", title: "Home Alone 2" },
        ],
    },

    {
        title: `Scenes that eventually became 
<a href="/shop/books/nobody-left-behind" class="internal"><i>Nobody Left Behind</i></a>`,
        icon: "s43",
        path: "/patreon/sarsuks-head",
        links: [
            {
                url: "https://www.patreon.com/posts/all-new-of-head-51426472",
                title: "The all new adventures of Sarsuk's head 1",
            },
            {
                url: "https://www.patreon.com/posts/all-new-of-head-51468548",
                title: "The all new adventures of Sarsuk's head 2",
            },
            {
                url: "https://www.patreon.com/posts/all-new-of-head-54538428",
                title: "The All New Adventures of Sarsuk's Head 3",
            },
            {
                url: "https://www.patreon.com/posts/all-new-of-head-55938675",
                title: "All New Adventures of Sarsuk's Head 4",
            },
            {
                url: "https://www.patreon.com/posts/all-new-of-head-59026689",
                title: "The All New Adventures of Sarsuk's Head 5",
            },
            {
                url: "https://www.patreon.com/posts/all-new-of-head-59810378",
                title: "The All-New Adventures of Sarsuk's Head 6",
            },
            {
                url: "https://www.patreon.com/posts/all-new-of-head-61932278",
                title: "The All New Adventures of Sarsuk's Head 7",
            },
        ],
    },

    {
        title: "Introductions for RPG scenes",
        icon: "",
        path: "/patreon/rpg-scenes",
        links: [{ url: "https://www.patreon.com/posts/rpg-scenes-51054618", title: "RPG Scenes" }],
    },

    {
        title: "A geroo couple are stuck raising an orphaned anup",
        icon: "",
        path: "/patreon/the-orphan",
        links: [
            { url: "https://www.patreon.com/posts/orphan-1-50777275", title: "The Orphan 1" },
            { url: "https://www.patreon.com/posts/orphan-2-50874851", title: "The Orphan 2" },
        ],
    },

    {
        title: "Sloshed Fox: Some Nick and Judy sizeplay",
        icon: "s93",
        path: "/patreon/the-sloshed-fox",
        links: [
            { url: "https://www.patreon.com/posts/sloshed-fox-1-50480111", title: "The Sloshed Fox 1" },
            { url: "https://www.patreon.com/posts/sloshed-fox-2-52862191", title: "The Sloshed Fox 2" },
            { url: "https://www.patreon.com/posts/sloshed-fox-3-56646116", title: "The Sloshed Fox 3" },
            { url: "https://www.patreon.com/posts/sloshed-bunny-1-62836549", title: "The Sloshed Bunny 1" },
        ],
    },

    {
        title: "No big drama, no exciting chases, just ringel playing cards after work",
        icon: "",
        path: "/patreon/game-night",
        links: [{ url: "https://www.patreon.com/posts/game-night-1-49918963", title: "Game Night 1" }],
    },

    {
        title: "Mrs. Robinson: Some montrose sex",
        icon: "s73",
        path: "/patreon/mrs-robinson",
        links: [
            { url: "https://www.patreon.com/posts/mrs-robinson-1-49637446", title: "Mrs. Robinson 1" },
            { url: "https://www.patreon.com/posts/mrs-robinson-2-49684220", title: "Mrs. Robinson 2" },
            { url: "https://www.patreon.com/posts/mrs-robinson-3-49726150", title: "Mrs. Robinson 3" },
        ],
    },

    {
        title: "How Kanti lost his virginity (and some bonus Tish sex stuff)",
        icon: "s13",
        path: "/patreon/kantis-sex-life",
        links: [{ url: "https://www.patreon.com/posts/kantis-sex-life-49073490", title: "Kanti's Sex Life" }],
    },

    {
        title: "Reversing a scene about a poor embarrassed geordian",
        icon: "",
        path: "/patreon/geordian-sex-toy",
        links: [{ url: "https://www.patreon.com/posts/geordian-sex-toy-49041510", title: "Geordian Sex Toy" }],
    },

    {
        title: `What truly happened to Commissioner Sarsuk? Another thread that eventually became
<a href="/shop/books/nobody-left-behind" class="internal"><i>Nobody Left Behind</i></a>`,
        icon: "s43",
        path: "/patreon/the-end",
        links: [
            { url: "https://www.patreon.com/posts/end-1-48687685", title: "The End 1" },
            { url: "https://www.patreon.com/posts/end-2-48687873", title: "The End 2" },
            { url: "https://www.patreon.com/posts/end-3-48688015", title: "The End 3" },
        ],
    },

    {
        title: "A very stupid joke about bulls and cows that I set in Mulgore",
        icon: "",
        path: "/patreon/tauren-joke",
        links: [{ url: "https://www.patreon.com/posts/tauren-joke-48504612", title: "Tauren Joke" }],
    },

    {
        title: "A stupid quicky about a krakun getting a check-up",
        icon: "",
        path: "/patreon/doctors-visit",
        links: [{ url: "https://www.patreon.com/posts/doctor-visit-48432412", title: "Doctor Visit" }],
    },

    {
        title: "A fun way to pass the time when pinned down in a firefight.",
        icon: "s14",
        path: "/patreon/battlefield-blow-job",
        links: [{ url: "https://www.patreon.com/posts/battlefield-blow-47224481", title: "Battlefield Blow Job" }],
    },

    {
        title: "Spin the Bottle: How did Ateri lose his virginity?",
        icon: "s32",
        path: "/patreon/ateri-virginity",
        links: [
            { url: "https://www.patreon.com/posts/spin-bottle-1-47185760", title: "Spin the Bottle 1" },
            { url: "https://www.patreon.com/posts/spin-bottle-2-47213599", title: "Spin the Bottle 2" },
            { url: "https://www.patreon.com/posts/spin-bottle-3-4-47542807", title: "Spin the Bottle 3 & 4" },
        ],
    },

    {
        title: "Anthro-kangaroos meet anthro-sharks",
        icon: "s24",
        path: "/patreon/tryonn",
        links: [{ url: "https://www.patreon.com/posts/tryonn-1-46890856", title: "Tryonn 1" }],
    },

    {
        title: "Synth: Some near-future human/anthro-fox experimentation",
        icon: "",
        path: "/patreon/synth",
        links: [
            { url: "https://www.patreon.com/posts/synth-1-46326894", title: "Synth 1" },
            { url: "https://www.patreon.com/posts/synth-2-46386300", title: "Synth 2" },
            { url: "https://www.patreon.com/posts/synth-3-46470969", title: "Synth 3" },
            { url: "https://www.patreon.com/posts/synth-4-50440496", title: "Synth 4" },
        ],
    },

    {
        title: "Gas Miner: An old geroo ducks out on his Going Away",
        icon: "",
        path: "/patreon/gas-miner",
        links: [
            { url: "https://www.patreon.com/posts/gas-miner-1-45345963", title: "Gas Miner 1" },
            { url: "https://www.patreon.com/posts/gas-miner-2-45442963", title: "Gas Miner 2" },
            { url: "https://www.patreon.com/posts/gas-miner-3-45466915", title: "Gas Miner 3" },
            { url: "https://www.patreon.com/posts/gas-miner-4-45660902", title: "Gas Miner 4" },
        ],
    },

    {
        title: "Foul-mouthed insurance agent abducted by geroo",
        icon: "s34",
        path: "/patreon/carol",
        links: [
            { url: "https://www.patreon.com/posts/carol-1-45200803", title: "Carol 1" },
            { url: "https://www.patreon.com/posts/carol-2-45232383", title: "Carol 2" },
        ],
    },

    {
        title: "Rubberband World: Gretchen the donkey goes off on a non-HC adventure",
        icon: "s44",
        path: "/patreon/rubberband-world",
        links: [
            { url: "https://www.patreon.com/posts/rubberband-world-44419179", title: "Rubberband World 1" },
            { url: "https://www.patreon.com/posts/rubberband-world-44458485", title: "Rubberband World 2" },
            { url: "https://www.patreon.com/posts/rubberband-world-44605299", title: "Rubberband World 3" },
            {
                url: "https://www.patreon.com/posts/rubberband-world-44675394",
                title: "Rubberband World (drawing of Gretchen)",
            },
            { url: "https://www.patreon.com/posts/rubberband-world-46932545", title: "Rubberband World 4" },
            { url: "https://www.patreon.com/posts/gretchen-47044630", title: "Gretchen!" },
            { url: "https://www.patreon.com/posts/rubberband-world-54949999", title: "Rubberband World 5" },
            { url: "https://www.patreon.com/posts/rubberband-world-109654197", title: "Rubberband World 6" },
            { url: "https://www.patreon.com/posts/rubberband-world-111689029", title: "Rubberband World 7" },
        ],
    },

    {
        title: "Some fan-fiction with Nick and Judy as Fox Mulder and Dana Scully",
        icon: "s93",
        path: "/patreon/z-files",
        links: [{ url: "https://www.patreon.com/posts/z-files-1-43912206", title: "The Z-Files 1" }],
    },

    {
        title: "An anthropologist's study of the montrose people",
        icon: "s73",
        path: "/patreon/montrosec",
        links: [
            { url: "https://www.patreon.com/posts/montrosetec-1-43767005", title: "Montrosetec 1" },
            { url: "https://www.patreon.com/posts/montrose-sketch-48755152", title: "Montrose (sketch)" },
        ],
    },

    {
        title: "Turek Ray Gun: What happens when the researcher accidentally becomes the test subject?",
        icon: "",
        path: "/patreon/turek-ray-gun",
        links: [
            { url: "https://www.patreon.com/posts/turek-ray-gun-1-43722530", title: "Turek Ray Gun 1" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-2-44786619", title: "Turek Ray Gun 2" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-3-45907168", title: "Turek Ray Gun 3" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-4-46023797", title: "Turek Ray Gun 4" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-5-46107986", title: "Turek Ray Gun 5" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-6-46188979", title: "Turek Ray Gun 6" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-7-46764694", title: "Turek Ray Gun 7" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-8-48756080", title: "Turek Ray Gun 8" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-9-50004619", title: "Turek Ray Gun 9" },
            { url: "https://www.patreon.com/posts/turek-shrink-ray-56396511", title: "Turek Shrink Ray 10" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-11-56396750", title: "Turek Ray Gun 11" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-12-58676327", title: "Turek Ray Gun 12" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-13-58981076", title: "Turek Ray Gun 13" },
            { url: "https://www.patreon.com/posts/turek-ray-gun-14-69109017", title: "Turek Ray Gun 14" },
        ],
    },

    {
        title: "A nasty, gritty backstory fan-fiction for Adrian from Rick Griffin's A+H Club",
        icon: "s72",
        path: "/patreon/adrian",
        links: [
            { url: "https://www.patreon.com/posts/h-club-1-43518643", title: "A+H Club 1" },
            { url: "https://www.patreon.com/posts/h-club-2-43656899", title: "A+H Club 2" },
        ],
    },

    {
        title: "A couple of geroo cubs grow up together and fall in love",
        icon: "",
        path: "/patreon/geroo-romance",
        links: [{ url: "https://www.patreon.com/posts/geroo-romance-1-43463469", title: "Geroo Romance 1" }],
    },

    {
        title: `Sample for the now-released <a href="/shop/books/skeleton-crew/audiobook"><i>Skeleton Crew</i>
audiobook</a>`,
        icon: "s13",
        path: "/patreon/skeleton-crew",
        links: [
            { url: "https://www.patreon.com/posts/skeleton-crew-42121449", title: "Skeleton Crew Audiobook Ch1" },
            { url: "https://www.patreon.com/posts/skeleton-crew-42177837", title: "Skeleton Crew Audiobook Ch2" },
            { url: "https://www.patreon.com/posts/skeleton-crew-42373559", title: "Skeleton Crew Audiobook Ch3" },
            { url: "https://www.patreon.com/posts/skeleton-crew-43771438", title: "Skeleton Crew Audiobook Ch4" },
            { url: "https://www.patreon.com/posts/skeleton-crew-52387461", title: "Skeleton Crew Audiobook Ch29" },
        ],
    },

    {
        title: "Inzari: A really crude story to go with our really crude comic",
        icon: "s54",
        path: "/patreon/inzari-crude",
        links: [{ url: "https://www.patreon.com/posts/inzaris-crude-42064163", title: "Inzari's Crude Story" }],
    },

    {
        title: "A really crude comic",
        icon: "s54",
        path: "/patreon/crude-comic",
        links: [{ url: "https://www.patreon.com/posts/nsfw-pic-42049906", title: "NSFW PIC" }],
    },

    {
        title: "Tarakoshi: My favorite krakun",
        icon: "",
        path: "/patreon/tarakoshi",
        links: [{ url: "https://www.patreon.com/posts/tarakoshi-40540236", title: "Tarakoshi" }],
    },

    {
        title: `Story-in-a-story that was folded into 
<a href="/shop/books/executioners-gambit" class="internal"><i>Executioner's Gambit</i></a>`,
        icon: "s64",
        path: "/patreon/boots",
        links: [
            { url: "https://www.patreon.com/posts/boots-1-40319050", title: "Boots 1" },
            { url: "https://www.patreon.com/posts/boots-2-58426443", title: "Boots 2" },
            { url: "https://www.patreon.com/posts/boots-3-58476425", title: "Boots 3" },
            { url: "https://www.patreon.com/posts/ykahi-58517546", title: "Ykahi" },
            { url: "https://www.patreon.com/posts/boots-4-60790830", title: "Boots 4" },
            { url: "https://www.patreon.com/posts/boots-1-ver-3-60956207", title: "Boots 1 (ver 3) and sketches!" },
            { url: "https://www.patreon.com/posts/boots-2-ver-3-61094558", title: "Boots 2 (ver 3)" },
            { url: "https://www.patreon.com/posts/boots-3-ver-3-61247216", title: "Boots 3 (ver 3)" },
            { url: "https://www.patreon.com/posts/boots-4-ver-3-62266835", title: "Boots 4 (ver 3)" },
            { url: "https://www.patreon.com/posts/boots-5-ver-3-62483470", title: "Boots 5 (ver 3)" },
            { url: "https://www.patreon.com/posts/boots-1-ver-5-69409920", title: "Boots 1 (ver 5)" },
            { url: "https://www.patreon.com/posts/boots-2-ver-5-71847573", title: "Boots 2 (ver 5)" },
            { url: "https://www.patreon.com/posts/boots-3-ver-5-71946854", title: "Boots 3 (ver 5)" },
            { url: "https://www.patreon.com/posts/boots-4-ver-5-72127209", title: "Boots 4 (ver 5)" },
            { url: "https://www.patreon.com/posts/boots-5-ver-5-72156474", title: "Boots 5 (ver 5)" },
            { url: "https://www.patreon.com/posts/boots-6-ver-5-72268714", title: "Boots 6 (ver 5)" },
            { url: "https://www.patreon.com/posts/boots-7-ver-5-72429220", title: "Boots 7 (ver 5)" },
            { url: "https://www.patreon.com/posts/boots-8-ver-5-72455940", title: "Boots 8 (ver 5)" },
            { url: "https://www.patreon.com/posts/boots-9-ver-5-72553184", title: "Boots 9 (ver 5)" },
            { url: "https://www.patreon.com/posts/boots-10-ver-5-72572251", title: "Boots 10 (ver 5)" },
        ],
    },

    {
        title: "Catastrophe: Asteroid impact aboard a geroo ship",
        icon: "s81",
        path: "/patreon/catastrophe",
        links: [
            { url: "https://www.patreon.com/posts/catastrophe-1-40105815", title: "Catastrophe 1" },
            { url: "https://www.patreon.com/posts/catastrophe-2-40147346", title: "Catastrophe 2" },
            { url: "https://www.patreon.com/posts/catastrophe-3-40180961", title: "Catastrophe 3" },
            { url: "https://www.patreon.com/posts/catastrophe-41347789", title: "Catastrophe 4" },
            { url: "https://www.patreon.com/posts/catastrophe-41834061", title: "Catastrophe 5" },
            { url: "https://www.patreon.com/posts/catastrophe-6-42467160", title: "Catastrophe 6" },
            { url: "https://www.patreon.com/posts/catastrophe-7-44748078", title: "Catastrophe 7" },
            { url: "https://www.patreon.com/posts/catastrophe-8-47835442", title: "Catastrophe 8" },
            { url: "https://www.patreon.com/posts/catastrophe-9-47895858", title: "Catastrophe 9" },
            { url: "https://www.patreon.com/posts/catastrophe-10-47999711", title: "Catastrophe 10" },
            { url: "https://www.patreon.com/posts/catastrophe-11-48067150", title: "Catastrophe 11" },
            { url: "https://www.patreon.com/posts/catastrophe-12-48154960", title: "Catastrophe 12" },
            { url: "https://www.patreon.com/posts/kaito-sketch-48197486", title: "Kai'to Sketch" },
            { url: "https://www.patreon.com/posts/vaagai-48472575", title: "Vaagai (Catastrophe)" },
            { url: "https://www.patreon.com/posts/catastrophe-7-2-48603716", title: "Catastrophe 7 (rev 2)" },
            { url: "https://www.patreon.com/posts/catastrophe-13-56081203", title: "Catastrophe 13" },
            { url: "https://www.patreon.com/posts/catastrophe-14-56124608", title: "Catastrophe 14" },
            { url: "https://www.patreon.com/posts/catastrophe-15-56217675", title: "Catastrophe 15" },
            { url: "https://www.patreon.com/posts/catastrophe-16-59847363", title: "Catastrophe 16" },
            { url: "https://www.patreon.com/posts/catastrophe-17-60197228", title: "Catastrophe 17" },
            { url: "https://www.patreon.com/posts/catastrophe-18-78268744", title: "Catastrophe 18" },
            { url: "https://www.patreon.com/posts/catastrophe-19-78341823", title: "Catastrophe 19" },
            { url: "https://www.patreon.com/goataroo/posts/catastrophe-1-164894456", title: "Catastrophe 1 (new)" },
            { url: "https://www.patreon.com/goataroo/posts/catastrophe-2-2-170392359", title: "Catastrophe 2 (ver 2)" },
            { url: "https://www.patreon.com/goataroo/posts/catastrophe-2-1-171038124", title: "Catastrophe 2.1" },
            { url: "https://www.patreon.com/goataroo/posts/catastrophe-1-179772269", title: "Catastrophe 1" },
        ],
    },

    {
        title: "A sick story that I played with a very long time ago, but only wrote a little for",
        icon: "",
        path: "/patreon/sick",
        links: [{ url: "https://www.patreon.com/posts/sick-untitled-40018302", title: "Sick, untitled" }],
    },

    {
        title: "A parody of <i>The Secret of NIHM</i>&nbsp;where we have kerrati instead of mice and rats",
        icon: "s91",
        path: "/patreon/secret-of-rbii",
        links: [{ url: "https://www.patreon.com/posts/secret-of-rbii-39908675", title: "The Secret of RBII" }],
    },

    {
        title: `Drafts, experiments and <em>so many</em> discarded scenes for
<a href="/shop/books/executioners-gambit" class="internal"><i>Executioner's Gambit</i></a>`,
        icon: "s92",
        path: "/patreon/executioners-gambit",
        links: [
            { url: "https://www.patreon.com/posts/tori-1-37011595", title: "Tori 1" },
            { url: "https://www.patreon.com/posts/tori-37642953", title: "Tori 2" },
            { url: "https://www.patreon.com/posts/tori-37684703", title: "Tori 3" },
            { url: "https://www.patreon.com/posts/tori-37747289", title: "Tori 4" },
            { url: "https://www.patreon.com/posts/tori-39454240", title: "Tori 5" },
            { url: "https://www.patreon.com/posts/tori-39828584", title: "Tori 6" },
            { url: "https://www.patreon.com/posts/tori-40686329", title: "Tori 7" },
            { url: "https://www.patreon.com/posts/tori-40723730", title: "Tori 8" },
            { url: "https://www.patreon.com/posts/tori-40750106", title: "Tori 9" },
            { url: "https://www.patreon.com/posts/tori-40773072", title: "Tori 10" },
            { url: "https://www.patreon.com/posts/tori-40803479", title: "Tori 11" },
            { url: "https://www.patreon.com/posts/tori-40866807", title: "Tori 12" },
            { url: "https://www.patreon.com/posts/tori-40998109", title: "Tori 13" },
            { url: "https://www.patreon.com/posts/tori-41026221", title: "Tori 14" },
            { url: "https://www.patreon.com/posts/tori-41080176", title: "Tori 15" },
            { url: "https://www.patreon.com/posts/tori-41139872", title: "Tori 16" },
            { url: "https://www.patreon.com/posts/tori-41181607", title: "Tori 17" },
            { url: "https://www.patreon.com/posts/tori-41316708", title: "Tori 18" },
            { url: "https://www.patreon.com/posts/tori-41570613", title: "Tori 19" },
            { url: "https://www.patreon.com/posts/tori-41820236", title: "Tori 20" },
            { url: "https://www.patreon.com/posts/tori-41959004", title: "Tori 21" },
            { url: "https://www.patreon.com/posts/tori-41994171", title: "Tori 22" },
            { url: "https://www.patreon.com/posts/tori-42053350", title: "Tori 23" },
            { url: "https://www.patreon.com/posts/tori-42149893", title: "Tori 24" },
            { url: "https://www.patreon.com/posts/tori-42218721", title: "Tori 25" },
            { url: "https://www.patreon.com/posts/tori-42270333", title: "Tori 26" },
            { url: "https://www.patreon.com/posts/tori-42331339", title: "Tori 27" },
            { url: "https://www.patreon.com/posts/tori-42337026", title: "Tori 28" },
            { url: "https://www.patreon.com/posts/tori-42359596", title: "Tori 29" },
            { url: "https://www.patreon.com/posts/tori-42364079", title: "Tori 30" },
            { url: "https://www.patreon.com/posts/tori-42413780", title: "Tori 31" },
            { url: "https://www.patreon.com/posts/tori-42545905", title: "Tori32" },
            { url: "https://www.patreon.com/posts/tori-42602682", title: "Tori33" },
            { url: "https://www.patreon.com/posts/tori-42629891", title: "Tori34" },
            { url: "https://www.patreon.com/posts/tori-42888254", title: "Tori35" },
            { url: "https://www.patreon.com/posts/tori-42928897", title: "Tori36" },
            { url: "https://www.patreon.com/posts/tori-42944209", title: "Tori37" },
            { url: "https://www.patreon.com/posts/tori-43057562", title: "Tori38" },
            { url: "https://www.patreon.com/posts/tori-43146577", title: "Tori39" },
            { url: "https://www.patreon.com/posts/tori-43189519", title: "Tori40" },
            { url: "https://www.patreon.com/posts/tori-43232704", title: "Tori41" },
            { url: "https://www.patreon.com/posts/drawing-of-tori-43839841", title: "Drawing of Tori" },
            { url: "https://www.patreon.com/posts/executioners-49173196", title: "Executioner's Gambit" },
            { url: "https://www.patreon.com/posts/tori-a2-1-2-49327615", title: "Tori A2.1-2" },
            { url: "https://www.patreon.com/posts/a3-2-doctors-49418354", title: "A3-2 Doctor's Visit" },
            { url: "https://www.patreon.com/posts/a3-1-2-talk-to-49470576", title: "A3.1-2 Talk to Sese" },
            { url: "https://www.patreon.com/posts/a4-2-pharmacist-49523263", title: "A4-2 Pharmacist Visit" },
            { url: "https://www.patreon.com/posts/a5-2-captain-49591769", title: "A5-2 Captain Gutassi" },
            { url: "https://www.patreon.com/posts/a5-1-2-daskatoma-49766642", title: "A5.1-2 Daskatoma" },
            { url: "https://www.patreon.com/posts/a5-2-2-purge-49876536", title: "A5.2-2 Purge" },
            { url: "https://www.patreon.com/posts/a5-3-2-gutassi-49884801", title: "A5.3-2 Convincing Gutassi" },
            { url: "https://www.patreon.com/posts/a6-2-meet-50995038", title: "A6-2 Meet the Neighbors" },
            { url: "https://www.patreon.com/posts/a7-2-happy-51112424", title: "A7-2 Happy Couple" },
            { url: "https://www.patreon.com/posts/a5-4-2-feelings-51193508", title: "A5.4-2 Conflicted Feelings" },
            { url: "https://www.patreon.com/posts/a8-2-accidental-51233250", title: "A8-2 Accidental Confession" },
            { url: "https://www.patreon.com/posts/a9-2a-tip-off-51854701", title: "A9-2a Tip-off" },
            { url: "https://www.patreon.com/posts/b1-2-social-51889192", title: "B1-2 Social Visit" },
            { url: "https://www.patreon.com/posts/b2-2-v-day-51933366", title: "B2-2 V-Day" },
            { url: "https://www.patreon.com/posts/b3-2-question-51997021", title: "B3-2 Hypothetical Question" },
            { url: "https://www.patreon.com/posts/b3-1-2-duties-52041923", title: "B3.1-2 Administrative Duties" },
            { url: "https://www.patreon.com/posts/b1-1-2-mass-52124788", title: "B1.1-2 Mass Murder" },
            { url: "https://www.patreon.com/posts/b4-2-52149830", title: "B4-2 Triangulation" },
            { url: "https://www.patreon.com/posts/b5-2-with-sese-52158752", title: "B5-2 Conversation with Sese" },
            { url: "https://www.patreon.com/posts/b6-2-door-locks-52176669", title: "B6-2 Door Locks" },
            { url: "https://www.patreon.com/posts/b7-2-nija-52186041", title: "B7-2 Nija Interview" },
            { url: "https://www.patreon.com/posts/b8-2-poisoned-52191616", title: "B8-2 Poisoned Catavi" },
            { url: "https://www.patreon.com/posts/b9-2-asui-52320261", title: "B9-2 Asui" },
            { url: "https://www.patreon.com/posts/b6-1-2-rules-57523307", title: "B6.1-2 Rules" },
            { url: "https://www.patreon.com/posts/b8-1-2-retired-57666176", title: "B8.1-2 Retired" },
            { url: "https://www.patreon.com/posts/b8-2-2-57707819", title: "B8.2-2 Misdirection" },
            { url: "https://www.patreon.com/posts/clean-up-57783749", title: "Clean Up" },
            { url: "https://www.patreon.com/posts/run-for-it-57812449", title: "Run For It" },
            { url: "https://www.patreon.com/posts/movie-night-57849757", title: "Movie Night" },
            { url: "https://www.patreon.com/posts/secret-57863682", title: "Secret" },
            { url: "https://www.patreon.com/posts/tori-holly-1-72749645", title: "Tori & Holly 1" },
            { url: "https://www.patreon.com/posts/geroo-new-look-72893621", title: "Geroo: A New Look" },
            { url: "https://www.patreon.com/posts/executioners-1-73064106", title: "Executioner's Gambit, Part 1" },
            { url: "https://www.patreon.com/posts/subcommander-73151342", title: "Subcommander Kimoa" },
            {
                url: "https://www.patreon.com/posts/executioners-73176799",
                title: "Executioner's Gambit (cover sketch)",
            },
            { url: "https://www.patreon.com/posts/runooa-interview-73194317", title: "Runo'oa Interview" },
            { url: "https://www.patreon.com/posts/shard-market-73357661", title: "Shard Market" },
            { url: "https://www.patreon.com/posts/shards-73393303", title: "Shards" },
            { url: "https://www.patreon.com/posts/bad-news-73440995", title: "Bad News" },
            { url: "https://www.patreon.com/posts/v-day-73533646", title: "V-day" },
            { url: "https://www.patreon.com/posts/executioners-2-73784788", title: "Executioner's Gambit (part 2)" },
            { url: "https://www.patreon.com/posts/overdue-75723226", title: "Overdue" },
            { url: "https://www.patreon.com/posts/offline-75760034", title: "Offline" },
            { url: "https://www.patreon.com/posts/bleeding-75965129", title: "Bleeding" },
            { url: "https://www.patreon.com/posts/thojys-apartment-76001591", title: "Thojy's Apartment" },
            { url: "https://www.patreon.com/posts/sutzir-in-space-76002071", title: "Sutzir in Space" },
            { url: "https://www.patreon.com/posts/executioners-76056699", title: "Seeking Help" },
            { url: "https://www.patreon.com/posts/executioners-1-76205512", title: "Climax 1" },
            { url: "https://www.patreon.com/posts/executioners-2-76205677", title: "Climax 2" },
            { url: "https://www.patreon.com/posts/executioners-1-76364109", title: "Jintauroka 1" },
            { url: "https://www.patreon.com/posts/executioners-2-76364236", title: "Jintauroka 2" },
            { url: "https://www.patreon.com/posts/executioners-1-76405285", title: "Daskatoma 1" },
            { url: "https://www.patreon.com/posts/executioners-2-76405389", title: "Daskatoma 2" },
            { url: "https://www.patreon.com/posts/executioners-76427010", title: "Movie Night" },
            { url: "https://www.patreon.com/posts/executioners-76443435", title: "Denouement" },
            { url: "https://www.patreon.com/posts/beta-draft-done-76532174", title: "Beta Draft Done!" },
            { url: "https://www.patreon.com/posts/executioners-79089456", title: "Executioner's Gambit" },
            { url: "https://www.patreon.com/posts/transferred-79248234", title: "Transferred" },
            { url: "https://www.patreon.com/posts/a3-new-lodging-80801336", title: "A3 New Lodging" },
            { url: "https://www.patreon.com/posts/a4-argument-80932061", title: "A4 Argument" },
            { url: "https://www.patreon.com/posts/a5-introductions-80949368", title: "A5 Introductions" },
            { url: "https://www.patreon.com/posts/a6-under-your-81059055", title: "A6 Under Your Tongue" },
            { url: "https://www.patreon.com/posts/a7-doctor-visit-81111930", title: "A7 Doctor Visit" },
            { url: "https://www.patreon.com/posts/a8-pharmacist-81159540", title: "A8 Pharmacist" },
            { url: "https://www.patreon.com/posts/a9-pariah-81231481", title: "A9 Pariah" },
            { url: "https://www.patreon.com/posts/a8-blackmail-81599397", title: "A8 Blackmail" },
            { url: "https://www.patreon.com/posts/a11-selta-84207061", title: "A11 Selta Interview" },
            { url: "https://www.patreon.com/posts/a12-hanging-out-84207554", title: "A12 Hanging out with Sese" },
            { url: "https://www.patreon.com/posts/a14-dentist-84336151", title: "A14 Dentist Story" },
            { url: "https://www.patreon.com/posts/a15-homesick-84380131", title: "A15 Homesick" },
            { url: "https://www.patreon.com/posts/a17-daskatoma-84430504", title: "A17 Daskatoma" },
            { url: "https://www.patreon.com/posts/a18-daskatoma-2-84592297", title: "A18 Daskatoma 2" },
            { url: "https://www.patreon.com/posts/a19-gutassi-84744735", title: "A19 Gutassi" },
            { url: "https://www.patreon.com/posts/a20-week-86536890", title: "A20 A Week" },
            { url: "https://www.patreon.com/posts/b1-stolis-work-86917098", title: "B1 Stoli's Work" },
            { url: "https://www.patreon.com/posts/b2-computer-88000847", title: "B2 Computer Search" },
            { url: "https://www.patreon.com/posts/b3-big-friend-88259490", title: "B3 Big Friend" },
            { url: "https://www.patreon.com/posts/b4-v-day-88302739", title: "B4 V-Day" },
            { url: "https://www.patreon.com/posts/b5-shard-market-88708405", title: "B5 Shard Market" },
            { url: "https://www.patreon.com/posts/b6-grabber-88770427", title: "B6 Grabber" },
            { url: "https://www.patreon.com/posts/b7-triangulation-88941107", title: "B7 Triangulation" },
            { url: "https://www.patreon.com/posts/b8-pulling-89885909", title: "B8 Pulling the Strings" },
            { url: "https://www.patreon.com/posts/b9-money-90005487", title: "B9 Money" },
            { url: "https://www.patreon.com/posts/b10-air-vent-90151250", title: "B10 Air Vent" },
            { url: "https://www.patreon.com/posts/b11-locksmithing-90191584", title: "B11 Locksmithing" },
            { url: "https://www.patreon.com/posts/b12-envelope-90499666", title: "B12 Envelope" },
            { url: "https://www.patreon.com/posts/b13-touching-91038493", title: "B13 Touching" },
            { url: "https://www.patreon.com/posts/b14-91461541", title: "B14 Brainstorming" },
            { url: "https://www.patreon.com/posts/b15-lesser-91983618", title: "B15 Lesser" },
            { url: "https://www.patreon.com/posts/b16-soap-92554967", title: "B16 Soap" },
            {
                url: "https://www.patreon.com/posts/thojy-getting-in-92717576",
                title: "Thojy Getting Kicked in the Face",
            },
            { url: "https://www.patreon.com/posts/update-and-b17-94512051", title: "B17 Food Inspector" },
            { url: "https://www.patreon.com/posts/b18-trophies-94796305", title: "B18 Trophies" },
            { url: "https://www.patreon.com/posts/b19-court-94835176", title: "B19 Court" },
            { url: "https://www.patreon.com/posts/b20-deluge-95196955", title: "B20 Deluge" },
            { url: "https://www.patreon.com/posts/b21-measure-95317412", title: "B21 A Measure" },
            { url: "https://www.patreon.com/posts/b22-plumbing-97836663", title: "B22 Plumbing Problems" },
            { url: "https://www.patreon.com/posts/b23-krakun-hide-97837119", title: "B23 Krakun Hide" },
            { url: "https://www.patreon.com/posts/c1-abandoned-98194101", title: "C1 Abandoned" },
            { url: "https://www.patreon.com/posts/c2-entombed-98247398", title: "C2 Entombed" },
            { url: "https://www.patreon.com/posts/c3-355-hours-98367588", title: "C3 355 Hours" },
            { url: "https://www.patreon.com/posts/c4-company-98367807", title: "C4 Company" },
            { url: "https://www.patreon.com/posts/c5-devils-98577517", title: "C5 Devil's Bargain" },
            { url: "https://www.patreon.com/posts/c6-bad-news-98735443", title: "C6 The Bad News" },
            { url: "https://www.patreon.com/posts/c7-negotiation-98735619", title: "C7 Negotiation" },
            { url: "https://www.patreon.com/posts/c8-radio-99079975", title: "C8 Radio" },
            { url: "https://www.patreon.com/posts/c9-sabotage-99151519", title: "C9 Sabotage" },
            { url: "https://www.patreon.com/posts/c10-coverup-99203535", title: "C10 Coverup" },
            { url: "https://www.patreon.com/posts/c11-cheese-roll-99347549", title: "C11 Cheese Roll" },
            { url: "https://www.patreon.com/posts/c12-prime-99686470", title: "C12 Prime Suspect" },
            { url: "https://www.patreon.com/posts/c13-majuscule-99686769", title: "C13 Majuscule" },
            { url: "https://www.patreon.com/posts/c14-krakun-in-100720426", title: "C14 Krakun in a Box" },
            { url: "https://www.patreon.com/posts/c15-jurisdiction-100721136", title: "C15 Jurisdiction" },
            { url: "https://www.patreon.com/posts/c16-tight-100984051", title: "C16 Tight Squeeze" },
            { url: "https://www.patreon.com/posts/c17-mortal-100984302", title: "C17 Mortal Combat" },
            { url: "https://www.patreon.com/posts/c18-guilt-101269135", title: "C18 Guilt" },
            { url: "https://www.patreon.com/posts/c19-tied-up-101389514", title: "C19 Tied Up" },
            { url: "https://www.patreon.com/posts/executioners-101455774", title: "Executioner's Gambit" },
            { url: "https://www.patreon.com/posts/druka-tori-108384180", title: "Druka & Tori Fanart" },
            { url: "https://www.patreon.com/posts/cover-reveal-108640342", title: "Cover Reveal!" },
            {
                url: "https://www.patreon.com/posts/random-gambit-109142405",
                title: "Random Executioner's Gambit Images",
            },
            {
                url: "https://www.patreon.com/posts/patreon-changes-110280410",
                title: "/patreon Changes & E.G. Illustrations",
            },
            {
                url: "https://www.patreon.com/posts/executioners-111499482",
                title: "Executioner's Gambit Illustrations",
            },
            {
                url: "https://www.patreon.com/posts/nose-hug-gambit-111745942",
                title: "Nose Hug! Executioner's Gambit Illustration",
            },
            { url: "https://www.patreon.com/posts/whats-in-this-111817200", title: "What's in this?" },
            {
                url: "https://www.patreon.com/posts/final-for-gambit-111884878",
                title: "Final Illustration for Executioner's Gambit!",
            },
            {
                url: "https://www.patreon.com/posts/executioners-pre-111954664",
                title: "Executioner's Gambit Pre-orders",
            },
        ],
    },

    {
        title: "An ultraviolent, sexual-but-not-sexy werewolf story",
        icon: "s74",
        path: "/patreon/werewolf",
        links: [
            { url: "https://www.patreon.com/posts/werewolf-1-37847490", title: "Werewolf 1" },
            { url: "https://www.patreon.com/posts/werewolf-0-37970084", title: "Werewolf 0" },
            { url: "https://www.patreon.com/posts/werewolf-2-39720825", title: "Werewolf 2" },
        ],
    },

    {
        title: "Lunsdie/Ckkkrt: A romance between an anup and a sourang",
        icon: "",
        path: "/patreon/lunsdie-and-ckkkrt",
        links: [
            {
                url: "https://www.patreon.com/posts/scene-suggestion-35651935",
                title: "Scene Suggestion—anup and sourang 1",
            },
            {
                url: "https://www.patreon.com/posts/scene-suggestion-35673363",
                title: "Scene Suggestion—anup and sourang 2",
            },
            {
                url: "https://www.patreon.com/posts/scene-suggestion-35736250",
                title: "Scene suggestion—anup and sourang 3",
            },
            {
                url: "https://www.patreon.com/posts/scene-suggestion-35936710",
                title: "Scene suggestion—anup and sourang 4",
            },
            {
                url: "https://www.patreon.com/posts/scene-suggestion-36185515",
                title: "Scene suggestion—anup and sourang 5",
            },
            {
                url: "https://www.patreon.com/posts/scene-suggestion-36799632",
                title: "Scene suggestion—anup and sourang 6",
            },
            {
                url: "https://www.patreon.com/posts/scene-suggestion-36837836",
                title: "Scene suggestion—anup and sourang 7",
            },
            {
                url: "https://www.patreon.com/posts/scene-suggestion-36876530",
                title: "Scene suggestion—anup and sourang 8",
            },
            {
                url: "https://www.patreon.com/posts/scene-suggestion-36934374",
                title: "Scene suggestion—anup and sourang 9",
            },
            { url: "https://www.patreon.com/posts/anup-sourang-10-39483101", title: "Anup/Sourang 10" },
            { url: "https://www.patreon.com/posts/anup-sourang-11-39501872", title: "Anup/Sourang 11" },
            { url: "https://www.patreon.com/posts/anup-sourang-12-41544183", title: "Anup/Sourang 12" },
            { url: "https://www.patreon.com/posts/anup-sourang-13-41640433", title: "Anup/sourang 13" },
            { url: "https://www.patreon.com/posts/anup-sourang-14-42869817", title: "Anup/sourang 14" },
            { url: "https://www.patreon.com/posts/lunsdie-ckkkrt-45043589", title: "Lunsdie/Ckkkrt 15" },
            { url: "https://www.patreon.com/posts/lunsdie-ckkkrt-73875082", title: "Lunsdie/Ckkkrt 16" },
            { url: "https://www.patreon.com/posts/anup-sourang-17-85070128", title: "Anup/Sourang 17" },
            { url: "https://www.patreon.com/posts/anup-sourang-18-86815166", title: "Anup/Sourang 18" },
        ],
    },

    {
        title: "Game Night: An adventure in deep space",
        icon: "",
        path: "/patreon/game-night",
        links: [{ url: "https://www.patreon.com/posts/game-night-1-39406482", title: "Game Night 1" }],
    },

    {
        title: "A romance between a lio and a sourang",
        icon: "",
        path: "/patreon/lio-and-sourang",
        links: [
            { url: "https://www.patreon.com/posts/lio-sourang-1-39332153", title: "Lio/Sourang 1" },
            { url: "https://www.patreon.com/posts/lio-sourang-2-40253453", title: "Lio/Sourang 2" },
            { url: "https://www.patreon.com/posts/lio-sourang-3-40281488", title: "Lio/Sourang 3" },
            { url: "https://www.patreon.com/posts/lio-sourang-4-41428012", title: "Lio/Sourang 4" },
            { url: "https://www.patreon.com/posts/lio-sourang-5-41694919", title: "Lio/sourang 5" },
            { url: "https://www.patreon.com/posts/lio-sourang-6-43273867", title: "Lio/sourang 6" },
        ],
    },

    {
        title: "Trio: This is romance between Ateri, Jakari, and Sur'an",
        icon: "s84",
        path: "/patreon/trio",
        links: [
            { url: "https://www.patreon.com/posts/trio-1-38980259", title: "Trio 1" },
            { url: "https://www.patreon.com/posts/trio-2-39010034", title: "Trio 2" },
            { url: "https://www.patreon.com/posts/trio-3-39050998", title: "Trio 3" },
            { url: "https://www.patreon.com/posts/trio-4-39262432", title: "Trio 4" },
        ],
    },

    {
        title: "A religious dream I had",
        icon: "",
        path: "/patreon/religious-dream",
        links: [
            { url: "https://www.patreon.com/posts/dream-1-39197342", title: "Dream 1" },
            { url: "https://www.patreon.com/posts/dream-2-39228029", title: "Dream 2" },
        ],
    },

    {
        title: "Freaky Fiveday: A parody of <i>Freaky Friday</i>&nbsp;with a body swap between a krakun and geroo",
        icon: "",
        path: "/patreon/freaky-fiveday",
        links: [
            { url: "https://www.patreon.com/posts/freaky-fiveday-1-38720634", title: "Freaky Fiveday 1" },
            { url: "https://www.patreon.com/posts/freaky-fiveday-2-38905405", title: "Freaky Fiveday 2" },
            { url: "https://www.patreon.com/posts/freaky-fiveday-3-42727990", title: "Freaky Fiveday 3" },
            { url: "https://www.patreon.com/posts/freaky-fiveday-4-55466378", title: "Freaky Fiveday 4" },
            { url: "https://www.patreon.com/posts/freaky-fiveday-5-63726626", title: "Freaky Fiveday 5" },
            { url: "https://www.patreon.com/posts/freaky-fiveday-6-66856507", title: "Freaky Fiveday 6" },
            { url: "https://www.patreon.com/posts/freaky-fiveday-7-77250758", title: "Freaky Fiveday 7" },
            { url: "https://www.patreon.com/posts/freaky-fiveday-8-80249426", title: "Freaky Fiveday 8" },
            { url: "https://www.patreon.com/posts/freaky-fiveday-9-80317036", title: "Freaky Fiveday 9" },
        ],
    },

    {
        title: "Kanti 4: A sequel to <i>Fair Trade</i>&nbsp;I'm playing with",
        icon: "s13",
        path: "/patreon/kanti-4",
        links: [
            { url: "https://www.patreon.com/posts/kanti-1-37051173", title: "Kanti 1" },
            { url: "https://www.patreon.com/posts/kanti-2-37084518", title: "Kanti 2" },
            { url: "https://www.patreon.com/posts/kanti-3-37124323", title: "Kanti 3" },
            { url: "https://www.patreon.com/posts/kanti-4-37126102", title: "Kanti 4?" },
            { url: "https://www.patreon.com/posts/kanti-10-37205114", title: "Kanti 10" },
            { url: "https://www.patreon.com/posts/kanti-11-37241685", title: "Kanti 11" },
            { url: "https://www.patreon.com/posts/kanti-12-37280442", title: "Kanti 12" },
            { url: "https://www.patreon.com/posts/kanti-37288467", title: "Kanti" },
            { url: "https://www.patreon.com/posts/kanti-5-37521340", title: "Kanti 5" },
            { url: "https://www.patreon.com/posts/kanti-4-5-37603951", title: "Kanti 4.5" },
            { url: "https://www.patreon.com/posts/kanti-5-38235284", title: "Kanti 5" },
            { url: "https://www.patreon.com/posts/kanti-6-38477724", title: "Kanti 6" },
            { url: "https://www.patreon.com/posts/kanti-13-70480005", title: "Kanti 13" },
        ],
    },

    {
        title: "An erotic story about Max the mysa",
        icon: "s23",
        path: "/patreon/max",
        links: [
            { url: "https://www.patreon.com/posts/max-1-36760487", title: "Max 1" },
            { url: "https://www.patreon.com/posts/max-2-36943057", title: "Max 2" },
            { url: "https://www.patreon.com/posts/max-3-41882154", title: "Max 3" },
            { url: "https://www.patreon.com/posts/max-4-44920828", title: "Max 4" },
            { url: "https://www.patreon.com/posts/max-5-44976398", title: "Max 5" },
            { url: "https://www.patreon.com/posts/max-10-38110899", title: "Max 10" },
            { url: "https://www.patreon.com/posts/wip-of-max-49616651", title: "WIP of Max" },
            { url: "https://www.patreon.com/posts/max-commission-49907427", title: "Max Commission" },
        ],
    },

    {
        title: "Experimental alternate Earth fiction",
        icon: "",
        path: "/patreon/tijym",
        links: [{ url: "https://www.patreon.com/posts/tijym-38016392", title: "Tijym" }],
    },

    {
        title: "Gumshoe noir romance about a ringel",
        icon: "",
        path: "/patreon/ringel-bodice-ripper",
        links: [{ url: "https://www.patreon.com/posts/ringel-bodice-36713349", title: "Ringel Bodice Ripper" }],
    },

    {
        title: "AI from before the krakun banned the technology",
        icon: "",
        path: "/patreon/ai-vs-ai",
        links: [{ url: "https://www.patreon.com/posts/ai-vs-ai-36699269", title: "AI vs AI" }],
    },

    {
        title: "Fanfic for <i>Bugs on a Ring:</i>",
        icon: "",
        path: "/patreon/bugs-on-a-ring",
        links: [
            { url: "https://www.patreon.com/posts/bugs-on-ring-fan-36333683", title: "“Bugs on a Ring” fan-fiction" },
        ],
    },

    {
        title: "Litue: Experimental sequel for my erotic novel",
        icon: "s33",
        path: "/patreon/litue",
        links: [
            { url: "https://www.patreon.com/posts/sequel-to-long-33724604", title: "Sequel to <i>Long Way Home</i>" },
            { url: "https://www.patreon.com/posts/litue-1-version-53529526", title: "Litue 1 (version 2)" },
            { url: "https://www.patreon.com/posts/litue-2-53544597", title: "Litue 2" },
            { url: "https://www.patreon.com/posts/litue-3-53579660", title: "Litue 3" },
            { url: "https://www.patreon.com/posts/litue-4-53810669", title: "Litue 4" },
            { url: "https://www.patreon.com/posts/litue-5-53828227", title: "Litue 5" },
            { url: "https://www.patreon.com/posts/litue-6-53843500", title: "Litue 6" },
            { url: "https://www.patreon.com/posts/litue-7-53886419", title: "Litue 7" },
        ],
    },

    {
        title: "An early experiment for <i>Catastrophe</i>",
        icon: "",
        path: "/patreon/the-asteroid",
        links: [{ url: "https://www.patreon.com/posts/asteroid-26504682", title: "The Asteroid" }],
    },

    {
        title: "Medieval geroo setting",
        icon: "s52",
        path: "/patreon/medieval-gerootec",
        links: [
            { url: "https://www.patreon.com/posts/first-krakun-on-26504562", title: "The First Krakun on Gerootec" },
        ],
    },
];

export function find_story(path: string): Story | undefined {
    return STORIES.find((story) => story.path == path);
}
