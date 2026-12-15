import { homePlatformList } from "@/lib/home-platforms";
import { getPlanPolicy } from "@anidachi/protocol";
import {
  PRICING_FREE20_METERING_NOTE,
  PRICING_FRIENDS_NEED_SUBSCRIPTION_ANSWER,
  PRICING_IS_ANIDACHI_FREE_ANSWER,
} from "./pricing-copy";

export const homeFAQ = [
  {
    question: "Is AniDachi free?",
    answer: PRICING_IS_ANIDACHI_FREE_ANSWER,
  },
  {
    question: "How do my free minutes work?",
    answer: PRICING_FREE20_METERING_NOTE,
  },
  {
    question: "What streaming services does AniDachi support?",
    answer:
      `${homePlatformList("en")} in desktop Chrome. For Hulu, open the title on Disney+. AniDachi syncs each person’s own player, stays in sync through ads, and adds chat, reactions, voice and video. YouTube Shorts and embedded players are not supported.`,
  },
  {
    question: "How do I host a Crunchyroll watch party?",
    answer:
      "To host an anime watch party, install AniDachi in desktop Chrome and open an episode on Crunchyroll. Open the AniDachi panel, click Create room and share the invite link. Friends need the extension and their own access to the episode.",
  },
  {
    question: "Do all my friends need an AniDachi subscription?",
    answer: PRICING_FRIENDS_NEED_SUBSCRIPTION_ANSWER,
  },
  {
    question: "What's the difference between Plus and Pro?",
    answer:
      `Plus supports up to ${getPlanPolicy("plus").maxParticipants} people; Pro supports up to ${getPlanPolicy("pro").maxParticipants}, including the host. Both have no daily time limit and include personal watch history. Pro also has more microphones and priority support. Both offer monthly or yearly billing.`,
  },
  {
    question: "What is a watch party app?",
    answer:
      "A watch party app is an app to watch movies together when you're apart. Each person plays the same show or movie on their own screen and account, the app keeps play, pause and seeking in sync, and you chat or talk while you watch. It's the easiest way to watch movies with friends online. AniDachi works in desktop Chrome.",
  },
  {
    question: "Can you watch together online on any streaming service?",
    answer:
      "Not on every service yet. Use one of the supported services listed above in desktop Chrome. Everyone uses their own account on the service, so nobody shares a login or a screen, and each person sees the video at full quality.",
  },
  {
    question: "Do Netflix, Prime Video or Disney+ have their own watch party?",
    answer:
      "Not anymore. Netflix never had one. Prime Video removed Watch Party in 2024, and Disney+ ended GroupWatch in September 2023. Hulu no longer has a watch party (checked 25 Nov 2026). HBO Max offers SharePlay, but only on Apple devices with an ad-free plan. AniDachi works on all five in desktop Chrome.",
  },
  {
    question: "Is AniDachi a watch party website or an extension?",
    answer:
      "An extension. AniDachi runs in desktop Chrome on top of each person's own streaming tab, so the video plays from the service itself. Watch party websites such as Watch2Gether play shared links in their own room, which suits public YouTube videos but not Crunchyroll or Netflix episodes. The AniDachi website is where you manage your account and watch history.",
  },
  {
    question: "Can I watch YouTube together with AniDachi?",
    answer:
      "Yes. Open a full youtube.com/watch page in desktop Chrome. A Free, Plus, or Pro host creates the room and shares the invite; friends join for free on their own video pages. Shorts, embeds, and the mobile apps are not supported. Async catch-up is coming soon.",
  },
  {
    question: "Can I watch anime with friends asynchronously?",
    answer:
      "Not yet. AniDachi currently supports live rooms where you watch and chat together. Async catch-up is coming soon.",
  },
  {
    question: "Do all my friends need a Crunchyroll account?",
    answer:
      "Each person needs their own access to the title on the service you watch. For Crunchyroll anime nights that means their own Crunchyroll account; Fan, the cheapest plan, is enough. The same goes for Netflix, Prime Video, Disney+ and HBO Max, and for Hulu titles in Disney+. On YouTube, each person uses their own YouTube session. AniDachi adds the sync, the room and the chat on top.",
  },
  {
    question: "Does Crunchyroll have a built-in watch party feature?",
    answer:
      "Only on Apple devices. Crunchyroll's iPhone, iPad and Apple TV apps support SharePlay on a FaceTime call, and there's no watch party button on the Crunchyroll website. On a computer, AniDachi's Chrome extension syncs playback on each person's Crunchyroll account and adds chat, reactions, and voice and video calls.",
  },
  {
    question: "How is AniDachi different from Teleparty?",
    answer:
      "Teleparty is free on Netflix, YouTube and most services with text chat; Crunchyroll and voice or video chat need Teleparty Premium. AniDachi includes chat, reactions, voice and video in every room, and Plus and Pro also save your personal watch progress.",
  },
  {
    question: "Does AniDachi work on mobile?",
    answer:
      "You can access your account and manage saved watch history on the website from your phone. Live watchrooms require desktop Chrome with the AniDachi extension installed.",
  },
];
