export const defaultSiteContent = {
  brandName: "Reyalo Estate",
  logoUrl: "/logo.webp",
  topBarText: "Thoughtful property advice, right here in Uttar Pradesh",
  heroEyebrow: "A more personal way to find home",
  heroLead: "Find a place",
  heroAccent: "that feels like yours.",
  heroSummary:
    "Quietly chosen homes, plots and spaces across Ghazipur, Varanasi and Lucknow — guided by people who know the streets.",
  heroImage: "/images/hero.webp",
  aboutEyebrow: "Our story",
  aboutTitle: "We know a house is never just a house.",
  aboutSummary:
    "It’s Sunday mornings, a longer table, and the quiet relief of holding the first key of your own. We built Reyalo Estate because finding a home, plot, or rental in Uttar Pradesh shouldn’t mean chasing outdated listings or unverified promises.",
  aboutSecondary:
    "As a local team working on the ground across Ghazipur, Varanasi, and Lucknow, we listen first, review every submission before it goes live, and stay beside you from the first call to the moment you walk in.",
  aboutImage: "/images/about-team.webp",
  sellEyebrow: "For owners, too",
  sellTitle: "Ready for your next chapter?",
  sellSummary:
    "Tell us a little about your property. We’ll take it from there — no account, no long forms, no fuss.",
  quoteText: "The right place doesn’t just fit your life. It makes a little more room for it.",
  quoteAuthor: "THE REYALO WAY · FIND. BUY. SELL. INVEST.",
  footerTagline: "Find. Buy. Sell. Invest. A little closer to home.",
  footerCities: "Ghazipur | Varanasi | Lucknow",
  copyrightText: "(c) 2026 Reyalo Estate. Made with care, right here.",
  // These shared defaults are rendered on both server and client. Keep them
  // environment independent to avoid different first-render HTML during hydration.
  contactPhone: "+918299312391",
  whatsappPhone: "918299312391",
  contactEmail: "hello@reyaloestate.com",
};

export type SiteContentData = typeof defaultSiteContent;
