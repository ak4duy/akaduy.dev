import type { Translation } from "@/lib/i18n/index";

export const en: Translation = {
  portfolio: {
    navigation: "Main navigation",
    skipToContent: "Skip to content",
    introduction: "A little about me",
    selectedWork: "Projects",
    recentWriting: "Recent posts",
    viewAll: "View all",
    experienceIntro:
      "Things I’m building, shipped, and projects I’ve helped along the way.",
    contactIntro: "A question, an idea, or just a hello. You can find me here.",
    blogIntro: "Notes, stories, and project updates.",
    allMonths: "All months",
    resetFilters: "Clear filters",
    pagination: "Blog pages",
    previousPage: "Previous page",
    nextPage: "Next page",
  },
  nav: {
    about: "About",
    experience: "Experience",
    blog: "Blog",
    contact: "Contact",
  },
  commandPalette: {
    label: "Command palette",
    open: "Search",
    placeholder: "Jump to a page or post...",
    empty: "No results.",
    pages: "Pages",
    posts: "Posts",
    language: "Switch language",
  },
  stage: {
    amp: "Play a chord through the amp",
    battery: "Social battery",
    batteryEmpty: "so lonely...",
  },
  home: {
    intro:
      "Self-taught developer.\nCurrently working with Java, Python, Rust, and whatever breaks next.",
    currentlyWorkingOn: "currently working on",
    backgroundTitle: "Background",
    background: [
      "Self-taught developer back in 2017 by learning Lua",
      "Currently working with Java, Python, Rust, and whatever breaks next",
    ],
    languagesTitle: "Languages & Tools",
    interestedTitle: "Interested In",
    projectsTitle: "Projects",
    blogPostsTitle: "Posts",
    morePosts: "More posts coming soon...",
    contactTitle: "Get in Touch",
    footer: "code, ideas, and the journey in between.",
  },
  experience: {
    workingOnTitle: "Working on",
    projectsTitle: "Projects",
    toolsTitle: "Tools",
    contributedToTitle: "Contributed to",
    workingOn: [
      {
        name: "Inkspace",
        href: "https://inkspace.akaduy.dev/",
        description: ["A cozy corner for friends."],
        tags: ["Typescript", "Docker", "Self-hosted"],
      },
      {
        name: "Séance",
        href: "https://seance.akaduy.dev/",
        description: [
          "Watch Deadlock match replays in 3D and dig into match and player stats.",
        ],
        tags: ["Rust", "TypeScript", "Three.js", "WebAssembly"],
      },
    ],
    projects: [
      {
        name: "1 in 10000 chance of Foxy jumpscare per second",
        href: "https://github.com/ak4duy/1_10000_jumpscare",
        description: [
          "An add-on that makes your study thrilling.",
          "Every second, there is a 1 in 10000 chance that Foxy will randomly jumpscare you.",
        ],
        tags: ["Python", "PyQt", "Anki Add-on"],
      },
      {
        name: "akaduy.dev",
        href: "https://github.com/ak4duy/akaduy.dev",
        description: [
          "My personal portfolio and blog website.",
          "I write blogs here and share updates about my personal projects.",
        ],
        tags: ["Next.js", "React", "Typescript", "Markdown"],
      },
      {
        name: "Discord Parcel",
        href: "https://github.com/ak4duy/discord-parcel",
        description: ["Split, send, and restore files through Discord."],
        tags: ["Rust", "File Transfer", "Discord", "Discord Bot"],
      },
      {
        name: "DeskForge",
        href: "https://github.com/ak4duy/DeskForge",
        description: [
          "A simple TUI launcher editor for Linux no one asked for.",
        ],
        tags: ["Rust", "Ratatui"],
      },
      {
        name: "Séance",
        href: "https://seance.akaduy.dev/",
        description: [
          "Watch Deadlock match replays in 3D and dig into match and player stats.",
        ],
        tags: ["Rust", "TypeScript", "Three.js", "WebAssembly"],
      },
      {
        name: "soundcrate",
        href: "https://github.com/ak4duy/soundcrate",
        description: [
          "A self-hosted Discord music bot for your local music library.",
        ],
        tags: ["Rust", "Serenity", "Songbird", "Docker"],
      },
    ],
    tools: [
      {
        name: "lamzu-linux-udev",
        href: "https://github.com/ak4duy/lamzu-linux-udev",
        description: [
          "Detects LAMZU mice and receivers and sets up their udev rules on Linux.",
        ],
        tags: ["Shell"],
      },
      {
        name: "wi-mesh-login",
        href: "https://github.com/ak4duy/wi-mesh-login",
        description: [
          "A quick CLI for logging into Wi-MESH (VN) and claim rewards.",
        ],
        tags: ["Rust", "CLI"],
      },
      {
        name: "tunnelcheck",
        href: "https://github.com/ak4duy/tunnelcheck",
        description: [
          "A small command-line uptime monitor configured with one TOML file.",
        ],
        tags: ["Rust", "CLI", "Monitoring"],
      },
      {
        name: "steam-playtime-dashboard",
        href: "https://github.com/ak4duy/steam-playtime-dashboard",
        description: [
          "Track your Steam play sessions and see them on a dashboard.",
        ],
        tags: ["TypeScript", "Dashboard"],
      },
    ],
    contributedTo: [
      {
        name: "Kopuz",
        href: "https://github.com/Kopuz-org/kopuz/",
        description: [
          "Open-source music player built with Rust and Dioxus.",
          "Contributed features and fixing bugs.",
        ],
        tags: ["Rust", "Dioxus"],
      },
    ],
  },
  contacts: [
    {
      href: "https://github.com/ak4duy",
      icon: "/contact-icons/github.svg",
      label: "GitHub",
      value: "@ak4duy",
      external: true,
    },
    {
      href: "https://matrix.to/#/@rien:akaduy.dev",
      icon: "/contact-icons/matrix-icon-white.png",
      label: "Matrix",
      value: "@rien:akaduy.dev",
      external: true,
    },
    {
      href: "https://discord.com/users/799965541283528714",
      icon: "/contact-icons/discord.svg",
      label: "Discord",
      value: "akaduy69420",
      external: true,
    },
    {
      href: "mailto:rien@akaduy.dev",
      icon: "/contact-icons/mail.svg",
      label: "Email",
      value: "rien@akaduy.dev",
      external: false,
    },
    {
      href: "https://github.com/ak4duy.gpg",
      icon: "/contact-icons/pgp.svg",
      label: "PGP Key",
      value: "For encrypted communication",
      external: true,
    },
  ],
  blog: {
    backToTop: "Back to top",
    readerTheme: "Reading theme",
    readerThemes: { dark: "Dark", sepia: "Warm", light: "Light" },
    contents: "Contents",
    searchPlaceholder: "Search posts...",
    tagFilterLabel: "Filter posts by tag",
    allTags: "All tags",
    archive: "ARCHIVE",
    thisMonth: "This month",
    lastMonth: "Last month",
    clearTagFilter: "Clear tag filter",
    noSearchResults: "No posts found.",
    minuteRead: "min read",
    pollVote: "Submit",
    pollCancel: "Cancel",
    pollVotes: "votes",
    pollVoted: "Voted",
    pollUndo: "Undo vote",
    pollLoading: "Loading poll...",
    pollPrivacy:
      "All votes are anonymous. We do not collect personal information.",
    pollPrivacyLink: "Learn more",

    pollError: "Could not load poll results.",
  },
  privacy: {
    metadataTitle: "Privacy | akaduy",
    metadataDescription: "Privacy information for akaduy's personal website.",
    title: "Privacy",
    updated: "Last updated: 14 October, 2026",
    intro:
      "This page explains what data is, and is not, intentionally collected when you visit this website.",
    homeLabel: "Home",
    sections: [
      {
        title: "No accounts or advertising trackers",
        paragraphs: [
          "This website does not require user accounts and does not intentionally collect personal information through forms on this site.",
          "This website does not use advertising trackers or sell visitor data.",
        ],
      },
      {
        title: "Blog polls",
        paragraphs: [
          "If you vote in a blog poll, the vote choice is stored with the poll ID so the poll results can be counted.",
          "To reduce vote spam, the API creates a salted hash from technical request data such as IP address, User-Agent, and poll ID. The raw IP address is not stored in the poll database.",
        ],
      },
      {
        title: "Website analytics",
        paragraphs: [
          "This website uses a self-hosted Umami instance to measure visits and understand how the site is used. Umami may process information such as viewed pages, referrer, browser/device details, and approximate location derived from network information.",
          "The analytics script uses this website's public Umami website ID to associate visits with this site. It is not an authentication secret. Analytics data is used to improve the website and is not used for advertising.",
        ],
      },
      {
        title: "Hosting and security",
        paragraphs: [
          "Hosting and network providers may temporarily process technical information such as IP address, browser information, request metadata, and security logs as part of delivering and protecting the website.",
        ],
      },
      {
        title: "Contact",
        paragraphs: [
          "If you have questions about this privacy page, you can contact me through the contact links on this website.",
        ],
      },
    ],
  },
};
