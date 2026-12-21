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
    id: "thumb-love-psychology",
    title: "Love Psychology",
    category: "Motivational Designs",
    subtitle: "YouTube Thumbnail · Anime storytelling style",
    aspect: "wide",
    imageUrl: "/assets/aistudio/thumbnail-love-psychology_2661d42c.jpg",
    isPlaceholder: false,
  },
  {
    id: "thumb-love-distraction",
    title: "Love Distraction",
    category: "Motivational Designs",
    subtitle: "YouTube Thumbnail · Split-panel composition",
    aspect: "wide",
    imageUrl: "/assets/aistudio/thumbnail-love-distraction_93246524.jpg",
    isPlaceholder: false,
  },
  {
    id: "thumb-wanted",
    title: "Wanted Mystery Board",
    category: "Gaming Designs",
    subtitle: "YouTube Thumbnail · Corkboard thread collage",
    aspect: "wide",
    imageUrl: "/assets/aistudio/thumbnail-wanted_6dbd7051.jpg",
    isPlaceholder: false,
  },
  {
    id: "thumb-morning-motivation",
    title: "Morning Motivation",
    category: "Motivational Designs",
    subtitle: "YouTube Thumbnail · 3D character typography",
    aspect: "wide",
    imageUrl: "/assets/aistudio/thumbnail-morning-motivation_77136842.jpg",
    isPlaceholder: false,
  },
  {
    id: "thumb-trading-loss-profit",
    title: "Trading Loss vs Profit",
    category: "Educational Designs",
    subtitle: "YouTube Thumbnail · Before & after finance split",
    aspect: "wide",
    imageUrl: "/assets/aistudio/thumbnail-trading-loss-profit_b3c2560d.jpg",
    isPlaceholder: false,
  },
  {
    id: "thumb-before-after",
    title: "Before & After Transformation",
    category: "YouTube Thumbnails",
    subtitle: "YouTube Thumbnail · High-contrast comparison",
    aspect: "wide",
    imageUrl: "/assets/aistudio/thumbnail-before-after_538bdbf4.jpg",
    isPlaceholder: false,
  },
  {
    id: "thumb-instagram-profile",
    title: "Instagram Profile Showcase",
    category: "Social Media Graphics",
    subtitle: "Social Graphic · Creator profile highlight",
    aspect: "wide",
    imageUrl: "/assets/aistudio/thumbnail-instagram-profile_3ab64ba4.jpg",
    isPlaceholder: false,
  },
  {
    id: "thumb-believe-yourself",
    title: "Believe In Yourself",
    category: "Educational Designs",
    subtitle: "YouTube Thumbnail · Illustrated whiteboard quote",
    aspect: "wide",
    imageUrl: "/assets/aistudio/thumbnail-believe-yourself_ffa8d229.jpg",
    isPlaceholder: false,
  },
  {
    id: "thumb-iphone-comparison",
    title: "iPhone Comparison",
    category: "YouTube Thumbnails",
    subtitle: "YouTube Thumbnail · Tech VS lineup",
    aspect: "wide",
    imageUrl: "/assets/aistudio/thumbnail-iphone-comparison_370601cf.jpg",
    isPlaceholder: false,
  },
];

export const DEFAULT_CONTACT_LINKS: ContactLinks = {
  instagram: "https://www.instagram.com/hitesh_rajpoot_0001?dmpr=MXV3c25ydnk5NHpiNw==",
  instagramHandle: "@hitesh_rajpoot_0001",
  email: "sanskarrajpoot315@gmail.com",
  whatsapp: "https://wa.me/917394075803",
  whatsappLabel: "+91 73940 75803",
};
