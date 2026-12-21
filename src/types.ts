export type PortfolioCategory =
  | "All"
  | "YouTube Thumbnails"
  | "Gaming Designs"
  | "Motivational Designs"
  | "Educational Designs"
  | "Social Media Graphics";

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, "All">;
  subtitle: string;
  aspect: "wide" | "tall" | "square" | "landscape";
  imageUrl?: string;
  /** Decorative inline visual theme for editable template slots without a generated photo */
  templateTheme?: "neon-poster" | "creator-grid" | "split-frame" | "bold-reel" | "minimal-quote";
  templateTag?: string;
  templateHeadline?: string;
  isPlaceholder?: boolean;
}

export interface PointTarget {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  radius: number; // normalized 0.10..0.45
}

export interface EditPlan {
  summary: string;
  scope: "region" | "inverse_region" | "full_image";
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  hueRotate: number;
  blur: number;
  vignette: number;
  glowColor: string;
  glowIntensity: number;
  tintColor: string;
  tintOpacity: number;
  spotlight: number;
  grayscale: number;
  textOverlay: string;
  textColor: string;
  textSize: number;
  generativeNote?: string;
}

export interface ContactLinks {
  instagram: string;
  instagramHandle: string;
  email: string;
  whatsapp: string;
  whatsappLabel: string;
}
