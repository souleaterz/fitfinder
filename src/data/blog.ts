import type { BrandType } from "@/lib/types";

/**
 * Static blog content.
 *
 * Guides are kept in code (rather than the database) because they're long-form
 * editorial that changes rarely and benefits from being version-controlled and
 * reviewed like any other content. Each post is structured data so the page can
 * render clean, accessible HTML with proper headings.
 */

export interface BlogSection {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  /** Used for the meta description and the listing excerpt. */
  description: string;
  /** ISO date. */
  date: string;
  readingTime: string;
  sections: BlogSection[];
  /** Comparison slugs to surface as related links. */
  relatedComparisons?: string[];
  relatedCategory?: BrandType;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "best-cheap-gyms-uk",
    title: "Best cheap gyms in the UK",
    description:
      "A plain-English look at the cheapest UK gym chains, what you actually get for a budget membership, and how to avoid paying more than you need to.",
    date: "2026-05-12",
    readingTime: "5 min read",
    relatedCategory: "gym",
    relatedComparisons: ["jd-gyms-vs-puregym", "puregym-vs-the-gym-group"],
    sections: [
      {
        paragraphs: [
          "Budget gym chains have changed what a UK gym membership costs. Where a traditional health club might charge £40–£60 a month on a fixed contract, the low-cost chains now start at around £20 a month with no minimum term. Here's how they compare and what to watch for.",
        ],
      },
      {
        heading: "What 'cheap' actually gets you",
        paragraphs: [
          "Most budget chains share the same core offer: 24/7 access, a large free-weights and resistance area, plenty of cardio machines, and a member app. Where they differ is in the extras — included classes, the number of locations, and whether your membership works at one gym or all of them.",
        ],
        bullets: [
          "PureGym and The Gym Group both start around £20–£22 a month and include free classes at most sites.",
          "JD Gyms often undercuts on headline price and has large free-weight areas, but has fewer locations.",
          "Anytime Fitness costs more but adds genuine 24/7 access plus worldwide club entry — usually on a 12-month term.",
        ],
      },
      {
        heading: "Where budget gyms cost more than expected",
        paragraphs: [
          "The sticker price isn't always the whole story. Watch for one-off joining or activation fees, higher prices at busy city-centre sites, and 'multi-gym' upgrades if you want to train at more than one location. Classes are usually included but the popular ones book up fast.",
        ],
      },
      {
        heading: "How to choose",
        paragraphs: [
          "Start with location — the best-value gym is the one close enough that you'll actually go. Then compare the contract terms (rolling monthly vs fixed), whether classes you want are included, and the multi-gym price if you travel. Our gym comparisons lay these out side by side so you can decide in a couple of minutes.",
        ],
      },
    ],
  },
  {
    slug: "best-high-protein-meal-prep-uk",
    title: "Best high-protein meal prep in the UK",
    description:
      "How UK meal prep and recipe-box services compare on protein, price per meal and convenience — and which type suits which goal.",
    date: "2026-05-02",
    readingTime: "6 min read",
    relatedCategory: "meal_prep",
    relatedComparisons: ["lions-prep-vs-musclefood", "gousto-vs-hellofresh"],
    sections: [
      {
        paragraphs: [
          "If you're training and trying to hit a protein target, meal prep can save a lot of time. UK services split into two camps: fully-cooked meals you just reheat, and recipe boxes you cook yourself. Both can be high-protein — they just suit different people.",
        ],
      },
      {
        heading: "Cooked meals vs recipe boxes",
        paragraphs: [
          "Prepared-meal services like Lions Prep and MuscleFood deliver dishes that are already cooked and macro-counted, which makes hitting a daily protein number almost automatic. Recipe boxes like HelloFresh and Gousto are usually cheaper per portion and fresher-tasting, but you do the cooking and need to pick higher-protein recipes yourself.",
        ],
        bullets: [
          "Want the least effort and reliable macros? Choose a fully-cooked, macro-counted service.",
          "Want lower cost and enjoy cooking? A recipe box with high-protein recipes works well.",
          "Mixing both — cooked meals on busy days, boxes at the weekend — is a common approach.",
        ],
      },
      {
        heading: "What to compare",
        paragraphs: [
          "Look beyond the headline price. Compare the protein per meal, the real price per portion (recipe boxes are usually cheaper on larger boxes), delivery coverage and days, and whether you're tied into a subscription or can order one-off.",
        ],
      },
      {
        heading: "A realistic take",
        paragraphs: [
          "No single service is best for everyone. The cooked-meal services win on convenience and consistent macros; the recipe boxes win on cost and freshness. Decide which of those matters most to you, then use our meal prep comparisons to check the numbers.",
        ],
      },
    ],
  },
  {
    slug: "how-to-choose-a-gym-membership",
    title: "How to choose a gym membership",
    description:
      "A simple, no-nonsense checklist for picking a UK gym membership you'll actually use — covering location, contracts, classes and hidden costs.",
    date: "2026-04-20",
    readingTime: "4 min read",
    relatedCategory: "gym",
    relatedComparisons: ["anytime-fitness-vs-jd-gyms"],
    sections: [
      {
        paragraphs: [
          "The best gym membership isn't the cheapest or the one with the most equipment — it's the one that fits your routine well enough that you keep going. Work through these five questions before you sign up.",
        ],
      },
      {
        heading: "1. Is it convenient enough?",
        paragraphs: [
          "Be honest about the journey. A gym 10 minutes away that you'll visit four times a week beats a slightly better one across town that you'll skip. Check opening hours against when you actually train — '24/7' matters if you work shifts.",
        ],
      },
      {
        heading: "2. What's the contract?",
        paragraphs: [
          "Budget chains are usually rolling monthly, so you can cancel any time. Franchise and premium gyms more often use a 12-month term. Neither is wrong — just know which you're agreeing to and what the cancellation terms are.",
        ],
      },
      {
        heading: "3. Do you need the extras?",
        bullets: [
          "Classes: included at most budget gyms, but check the timetable has sessions you'll attend.",
          "Pool, sauna or spa: rare at budget chains — if you want these, expect to pay more.",
          "Multi-gym access: useful if you travel; it's usually a small monthly upgrade.",
        ],
      },
      {
        heading: "4. What are the hidden costs?",
        paragraphs: [
          "Add up joining fees, peak-site pricing and any add-ons like personal training before comparing. Two gyms with the same monthly price can work out quite differently once these are included.",
        ],
      },
      {
        heading: "5. Compare like-for-like",
        paragraphs: [
          "Once you've shortlisted a couple of options, put them next to each other. Our gym comparisons show price, contract, access and features in one table so you can make the call quickly.",
        ],
      },
    ],
  },
];

export function getAllPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
