/**
 * Centralized image URLs so they're easy to swap later.
 * Stable Unsplash CDN URLs cropped for fitness studio imagery.
 */
export const studioImages = {
  heroPrimary:
    "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1800&q=80",
  heroSecondary:
    "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=80",
  heroBadge:
    "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=600&q=80",
  aboutFloor:
    "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1400&q=80",
  aboutCoach:
    "https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?auto=format&fit=crop&w=900&q=80",
  bookingAccent:
    "https://images.unsplash.com/photo-1521804906057-1df8fdb718b7?auto=format&fit=crop&w=1200&q=80",
  marqueeA:
    "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=700&q=80",
  marqueeB:
    "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=700&q=80",
  marqueeC:
    "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=700&q=80",
  marqueeD:
    "https://images.unsplash.com/photo-1571388208497-71bedc66e932?auto=format&fit=crop&w=700&q=80",
};

/**
 * Maps a service name keyword to a relevant fitness studio image. Tries the
 * most specific match first, then falls back to a default.
 */
const serviceImageMap: { keywords: string[]; url: string }[] = [
  {
    keywords: ["beginner"],
    url: "https://images.unsplash.com/photo-1571388208497-71bedc66e932?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["hiit", "interval"],
    url: "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["strength", "lift", "barbell"],
    url: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["mobility", "stretch", "yoga", "flex"],
    url: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["private", "personal", "1:1", "one-on-one"],
    url: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["group", "small group", "team"],
    url: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["cardio", "run", "row", "bike"],
    url: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["functional", "movement"],
    url: "https://images.unsplash.com/photo-1554344728-77cf90d9ed26?auto=format&fit=crop&w=1200&q=80",
  },
];

export function serviceImage(name: string, index = 0): string {
  const n = (name || "").toLowerCase();
  for (const entry of serviceImageMap) {
    if (entry.keywords.some((k) => n.includes(k))) return entry.url;
  }
  const fallback = [
    "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1571388208497-71bedc66e932?auto=format&fit=crop&w=1200&q=80",
  ];
  return fallback[index % fallback.length];
}
