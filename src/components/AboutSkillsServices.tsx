import {
  ArrowUpRight,
  Film,
  Layers,
  Palette,
  PenTool,
  Sliders,
  Sparkles,
  Type,
  Wand2,
} from "lucide-react";
import { ABOUT_PORTRAIT_IMAGE, SERVICES, SKILLS } from "../data/portfolioData";

interface AboutSkillsServicesProps {
  onOpenStudio: () => void;
}

const SKILL_ICONS = [Layers, Type, Palette, Wand2, Sliders, Film];

export default function AboutSkillsServices({ onOpenStudio }: AboutSkillsServicesProps) {
  return (
    <>
      {/* ABOUT ME — Signature reference dark grid with centered 3D portrait */}
      <section
        id="about"
        className="relative bg-designer-grid border-b border-white/10 py-20 sm:py-28 overflow-hidden"
      >
        {/* Subtle radial yellow glow behind center portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] rounded-full bg-[#E6FF00]/[0.09] blur-[120px]"
        />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <h2 className="font-display font-extrabold text-4xl sm:text-6xl tracking-tight text-[#F5F5F0]">
              ABOUT ME
            </h2>
            <p className="text-sm text-[#B8B8B0]">
              Sanskar · Graphic Designer &amp; Thumbnail Designer
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Info Glass Card */}
            <div className="lg:col-span-4 space-y-6 order-2 lg:order-1">
              <div className="glass-panel rounded-2xl p-6 sm:p-7 space-y-4">
                <p className="text-xs font-medium text-[#E6FF00] tracking-wide">
                  Introduction
                </p>
                <p className="text-[15px] sm:text-base text-[#E5E5DD] leading-relaxed">
                  Hello! I&apos;m Sanskar, a passionate graphic designer specializing in
                  eye-catching YouTube thumbnails and creative visual designs. I help
                  creators make their content stand out with powerful visuals.
                </p>
                <div className="pt-4 border-t border-white/10 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#B8B8B0]">
                  <span>Name: Sanskar</span>
                  <span aria-hidden="true">·</span>
                  <span>Focus: YouTube &amp; Visual Design</span>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <span className="text-xs text-[#9E9E96]">
                  Want to test an instant color or lighting edit?
                </span>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#E6FF00] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Studio
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </div>

            {/* Center 3D Character Portrait */}
            <div className="lg:col-span-4 order-1 lg:order-2 flex justify-center">
              <div className="relative w-full max-w-[360px] aspect-[3/4] rounded-3xl overflow-hidden border border-[#E6FF00]/25 bg-[#060606] shadow-[0_30px_90px_-30px_rgba(230,255,0,0.22)]">
                <img
                  src={ABOUT_PORTRAIT_IMAGE}
                  alt="3D cartoon portrait of Sanskar wearing sleek sunglasses and a neon yellow t-shirt"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050505] via-[#050505]/30 to-transparent"
                />
                <div className="absolute bottom-4 inset-x-4 flex items-center justify-between">
                  <div>
                    <p className="font-display font-bold text-lg text-[#F5F5F0]">Sanskar</p>
                    <p className="text-xs text-[#E6FF00]">Creative Visual Designer</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Craft & Focus Glass Card */}
            <div className="lg:col-span-4 space-y-6 order-3">
              <div className="glass-panel rounded-2xl p-6 sm:p-7 space-y-5">
                <p className="text-xs font-medium text-[#E6FF00] tracking-wide">
                  Creative Approach
                </p>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#F5F5F0]">
                      01. Instant Focal Hierarchy
                    </h3>
                    <p className="mt-1 text-sm text-[#B8B8B0] leading-relaxed">
                      Every visual is composed so viewers grasp the core idea within a fraction of a second.
                    </p>
                  </div>
                  <div className="pt-4 border-t border-white/10">
                    <h3 className="text-base font-semibold text-[#F5F5F0]">
                      02. Cinematic Lighting &amp; Contrast
                    </h3>
                    <p className="mt-1 text-sm text-[#B8B8B0] leading-relaxed">
                      Balanced rim lights, sharp cutouts, and deliberate color grading that pop on dark and light feeds.
                    </p>
                  </div>
                  <div className="pt-4 border-t border-white/10">
                    <h3 className="text-base font-semibold text-[#F5F5F0]">
                      03. Editable Creator Workflows
                    </h3>
                    <p className="mt-1 text-sm text-[#B8B8B0] leading-relaxed">
                      Upload any artwork directly into this portfolio or refine lighting live by pointing and speaking.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Marquee Band */}
      <div
        aria-hidden="true"
        className="border-b border-white/10 bg-[#0A0B08] py-4 overflow-hidden select-none"
      >
        <div className="flex w-max animate-marquee items-center gap-10 text-sm sm:text-base font-display font-semibold tracking-wide text-[#E6FF00]">
          {[...Array(2)].map((_, loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-10 pr-10">
              <span>YouTube Thumbnail Design</span>
              <span className="text-white/30">·</span>
              <span>Typography</span>
              <span className="text-white/30">·</span>
              <span>Color Grading</span>
              <span className="text-white/30">·</span>
              <span>Background Editing</span>
              <span className="text-white/30">·</span>
              <span>Photo Manipulation</span>
              <span className="text-white/30">·</span>
              <span>Video Editing</span>
              <span className="text-white/30">·</span>
            </div>
          ))}
        </div>
      </div>

      {/* MY SKILLS */}
      <section id="skills" className="bg-[#050505] py-20 sm:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium text-[#E6FF00] tracking-wide mb-2">
                Core Capabilities
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-[#F5F5F0]">
                MY SKILLS
              </h2>
            </div>
            <p className="text-sm text-[#B8B8B0] max-w-md">
              Focused disciplines built for high-retention YouTube visuals and clean modern branding.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SKILLS.map((skill, idx) => {
              const Icon = SKILL_ICONS[idx % SKILL_ICONS.length];
              return (
                <article
                  key={skill.name}
                  className="group glass-panel rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#E6FF00]/50 hover:shadow-[0_18px_45px_-20px_rgba(230,255,0,0.22)]"
                >
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs text-[#E6FF00] tabular-nums">
                      {skill.index}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#E6FF00] group-hover:bg-[#E6FF00] group-hover:text-[#050505] transition-colors">
                      <Icon size={18} />
                    </div>
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#F5F5F0] mb-2">
                    {skill.name}
                  </h3>
                  <p className="text-sm text-[#B8B8B0] leading-relaxed">
                    {skill.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* MY SERVICES */}
      <section id="services" className="bg-designer-grid py-20 sm:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium text-[#E6FF00] tracking-wide mb-2">
                What I Offer
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-[#F5F5F0]">
                MY SERVICES
              </h2>
            </div>
            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E6FF00] hover:underline whitespace-nowrap shrink-0"
            >
              Discuss a project
              <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((service) => (
              <article
                key={service.title}
                className="group glass-panel rounded-2xl p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-[#E6FF00]/55"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs text-[#9E9E96] group-hover:text-[#E6FF00] transition-colors tabular-nums">
                      {service.index}
                    </span>
                    <PenTool
                      size={16}
                      className="text-white/30 group-hover:text-[#E6FF00] transition-colors"
                    />
                  </div>
                  <h3 className="font-display font-bold text-2xl text-[#F5F5F0] mb-3 leading-tight">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[#B8B8B0] leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="mt-7 pt-4 border-t border-white/10 text-xs text-[#C8C8C0] flex items-center justify-between gap-3">
                  <span>{service.deliverable}</span>
                  <a
                    href="#contact"
                    aria-label={`Inquire about ${service.title}`}
                    className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center shrink-0 text-[#F5F5F0] group-hover:bg-[#E6FF00] group-hover:text-[#050505] group-hover:border-[#E6FF00] transition-colors"
                  >
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </article>
            ))}

            {/* 6th Balanced Studio Invitation Card */}
            <article className="rounded-2xl p-7 flex flex-col justify-between bg-[#E6FF00] text-[#050505] transition-transform duration-200 hover:-translate-y-1">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    Live
                  </span>
                  <Sparkles size={18} />
                </div>
                <h3 className="font-display font-extrabold text-2xl mb-3 leading-tight">
                  Point &amp; Speak Editing Studio
                </h3>
                <p className="text-sm text-[#1A1A16] leading-relaxed">
                  Click any area of a thumbnail, speak what lighting or color tweak you want, and preview instant live adjustments.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenStudio}
                className="mt-7 inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[#050505] text-[#E6FF00] text-sm font-semibold hover:bg-[#161714] transition-colors cursor-pointer"
              >
                Launch Studio
                <ArrowUpRight size={16} />
              </button>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
