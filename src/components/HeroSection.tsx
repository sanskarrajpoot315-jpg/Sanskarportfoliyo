import { ArrowDown, ArrowUpRight, Mic } from "lucide-react";
import { HERO_IMAGE } from "../data/portfolioData";

interface HeroSectionProps {
  onOpenStudio: () => void;
}

export default function HeroSection({ onOpenStudio }: HeroSectionProps) {
  return (
    <section id="top" className="relative pt-16 bg-[#050505]">
      {/* Reference-inspired full-width neon yellow 3D PORTFOLIO showcase */}
      <div className="relative w-full bg-[#E6FF00] overflow-hidden">
        <div className="max-w-[1600px] mx-auto relative">
          <div className="relative aspect-[16/9] max-h-[76vh] w-full overflow-hidden">
            <img
              src={HERO_IMAGE}
              alt="3D black glossy PORTFOLIO typography with Sanskar's 3D cartoon designer character wearing sunglasses on a neon yellow background"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center select-none"
            />
            {/* Seamless bottom vignette transitioning into obsidian canvas */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-28 bg-gradient-to-t from-[#050505] via-[#050505]/35 to-transparent"
            />
          </div>
        </div>
      </div>

      {/* Main Headline & Subheading strip */}
      <div className="bg-designer-dots border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-4 max-w-3xl">
              <p className="text-sm font-medium text-[#E6FF00] tracking-wide">
                Sanskar · Graphic Designer &amp; YouTube Thumbnail Designer
              </p>
              <h1 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-tight leading-[0.95] text-[#F5F5F0]">
                CREATIVE DESIGNER
              </h1>
              <p className="text-base sm:text-xl text-[#C8C8C0] max-w-xl leading-relaxed">
                I Turn Ideas Into Eye-Catching Visuals.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#work"
                className="btn-neon inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Explore Work
                <ArrowUpRight size={17} />
              </a>
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-[#F5F5F0] border border-white/20 bg-white/[0.04] hover:border-[#E6FF00] hover:text-[#E6FF00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mic size={16} />
                Point &amp; Speak Editor
              </button>
            </div>
          </div>

          {/* Animated Scroll Indicator */}
          <div className="mt-12 flex items-center justify-between border-t border-white/10 pt-6">
            <a
              href="#about"
              className="group inline-flex items-center gap-3 text-xs sm:text-sm font-medium text-[#B8B8B0] hover:text-[#E6FF00] transition-colors"
            >
              <span className="relative flex h-9 w-[1.5px] bg-white/15 overflow-hidden">
                <span className="absolute inset-x-0 top-0 h-full bg-[#E6FF00] animate-scroll-line" />
              </span>
              <span className="inline-flex items-center gap-1.5">
                Scroll to explore
                <ArrowDown size={14} className="group-hover:translate-y-0.5 transition-transform" />
              </span>
            </a>

            <div className="hidden sm:flex items-center gap-3 text-xs text-[#9E9E96]">
              <span>YouTube Thumbnails</span>
              <span aria-hidden="true">·</span>
              <span>Color Grading</span>
              <span aria-hidden="true">·</span>
              <span>Photo Manipulation</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
