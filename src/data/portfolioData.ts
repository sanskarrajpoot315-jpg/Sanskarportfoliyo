import type { ContactLinks, PortfolioCategory, PortfolioItem } from "../types";

export const HERO_IMAGE = "/src/assets/images/hero_sanskar_portfolio_1797832353954.jpg";
export const ABOUT_PORTRAIT_IMAGE = "/src/assets/images/about_sanskar_portrait_1797832356429.jpg";

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  "All",
  "YouTube Thumbnails",
  "Gaming Designs",
  "Motivational Designs",
  "Educational Designs",
  "Social Media Graphics",
];

export const SKILLS = [
  {
    index: "01",
    name: "YouTube Thumbnail Design",
    description: "Bold focal framing, clean silhouette separation, and instant readability on small mobile screens.",
  },
  {
    index: "02",
    name: "Typography",
    description: "Expressive 3D and display lettering balanced for contrast, rhythm, and zero clutter.",
  },
  {
    index: "03",
    name: "Color Grading",
    description: "High-impact chiaroscuro contrast, rim-light matching, and cohesive creator palettes.",
  },
  {
    index: "04",
    name: "Background Editing",
    description: "Clean subject cutouts, atmospheric depth blur, and custom studio backdrops.",
  },
  {
    index: "05",
    name: "Photo Manipulation",
    description: "Seamless multi-layer compositing with matching shadows, sparks, and lighting direction.",
  },
  {
    index: "06",
    name: "Video Editing",
    description: "Sharp pacing, dynamic motion titles, and visual polish matched to your channel style.",
  },
];

export const SERVICES = [
  {
    index: "01",
    title: "YouTube Thumbnail Design",
    description:
      "Scroll-stopping thumbnail concepts engineered for clarity, emotional contrast, and clean focal hierarchy.",
    deliverable: "High-resolution 16:9 PNG & source layout ready for upload.",
  },
  {
    index: "02",
    title: "Gaming Thumbnail Design",
    description:
      "Explosive character composites, neon rim lighting, dynamic energy sparks, and bold action compositions.",
    deliverable: "Custom game-key art grading & layered text styling.",
  },
  {
    index: "03",
    title: "Motivational Thumbnail Design",
    description:
      "Moody cinematic lighting, dramatic silhouettes, and sharp editorial typography that commands attention.",
    deliverable: "Cohesive thumbnail visuals for storytelling & mindset channels.",
  },
  {
    index: "04",
    title: "Social Media Graphics",
    description:
      "Striking carousels, posters, cover banners, and story visuals designed around one consistent visual identity.",
    deliverable: "Multi-ratio exports for Instagram, YouTube, and X.",
  },
  {
    index: "05",
    title: "Video Editing",
    description:
      "Crisp cuts, kinetic typography, subtle sound-synced transitions, and color grading that feels cinematic.",
    deliverable: "Short-form reels and long-form creator edits.",
  },
];

export const INITIAL_PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: "yt-cinema-lens",
    title: "Cinema Lens Lighting Concept",
    category: "YouTube Thumbnails",
    subtitle: "Editable sample · High-contrast rim lighting",
    aspect: "wide",
    imageUrl: "/src/assets/images/work_youtube_thumb_1797832355162.jpg",
    isPlaceholder: false,
  },
  {
    id: "mot-summit-ray",
    title: "Dawn Over the Ridge",
    category: "Motivational Designs",
    subtitle: "Editable sample · Dramatic sunburst grade",
    aspect: "tall",
    imageUrl: "/src/assets/images/work_motivational_design_1797832357257.jpg",
    isPlaceholder: false,
  },
  {
    id: "gm-cyber-arena",
    title: "Arena Leap Key Visual",
    category: "Gaming Designs",
    subtitle: "Editable sample · Neon energy composite",
    aspect: "wide",
    imageUrl: "/src/assets/images/work_gaming_design_1797832356011.jpg",
    isPlaceholder: false,
  },
  {
    id: "edu-prism-ray",
    title: "Refraction Study 3D Visual",
    category: "Educational Designs",
    subtitle: "Editable sample · Editorial glass geometry",
    aspect: "landscape",
    imageUrl: "/src/assets/images/work_educational_design_1797832357416.jpg",
    isPlaceholder: false,
  },
  {
    id: "sm-bold-carousel",
    title: "Social Carousel Layout Slot",
    category: "Social Media Graphics",
    subtitle: "Upload your own artwork to replace",
    aspect: "square",
    templateTheme: "neon-poster",
    templateTag: "Social Graphics",
    templateHeadline: "BOLD\nSYSTEM",
    isPlaceholder: true,
  },
  {
    id: "yt-slot-creator",
    title: "YouTube Breakdown Template",
    category: "YouTube Thumbnails",
    subtitle: "Upload your own artwork to replace",
    aspect: "landscape",
    templateTheme: "creator-grid",
    templateTag: "Thumbnail Slot",
    templateHeadline: "CLICK\nWORTHY",
    isPlaceholder: true,
  },
  {
    id: "gm-slot-match",
    title: "Esports Matchup Slot",
    category: "Gaming Designs",
    subtitle: "Upload your own artwork to replace",
    aspect: "square",
    templateTheme: "split-frame",
    templateTag: "Gaming Slot",
    templateHeadline: "VERSUS\nMODE",
    isPlaceholder: true,
  },
  {
    id: "edu-slot-guide",
    title: "Explainer Cover Slot",
    category: "Educational Designs",
    subtitle: "Upload your own artwork to replace",
    aspect: "landscape",
    templateTheme: "minimal-quote",
    templateTag: "Educational Slot",
    templateHeadline: "LEARN\nVISUALS",
    isPlaceholder: true,
  },
  {
    id: "sm-slot-reel",
    title: "Vertical Reel Cover Slot",
    category: "Social Media Graphics",
    subtitle: "Upload your own artwork to replace",
    aspect: "tall",
    templateTheme: "bold-reel",
    templateTag: "Reel Cover",
    templateHeadline: "FRAME\nBY\nFRAME",
    isPlaceholder: true,
  },
];

export const DEFAULT_CONTACT_LINKS: ContactLinks = {
  instagram: "https://www.instagram.com/hitesh_rajpoot_0001?dmpr=MXV3c25ydnk5NHpiNw==",
  instagramHandle: "@hitesh_rajpoot_0001",
  email: "sanskarrajpoot315@gmail.com",
  whatsapp: "https://wa.me/917394075803",
  whatsappLabel: "+91 73940 75803",
};
