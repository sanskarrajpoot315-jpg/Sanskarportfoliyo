import { useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Mic,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { PortfolioCategory, PortfolioItem } from "../types";
import { PORTFOLIO_CATEGORIES } from "../data/portfolioData";

interface PortfolioGalleryProps {
  items: PortfolioItem[];
  onReplaceImage: (id: string, dataUrl: string) => void;
  onAddProject: (item: PortfolioItem) => void;
  onDeleteProject: (id: string) => void;
  onResetDefaults: () => void;
  onOpenInStudio: (item: PortfolioItem) => void;
}

function TemplateArtwork({ item }: { item: PortfolioItem }) {
  const headlineLines = (item.templateHeadline ?? item.title.toUpperCase()).split("\n");

  if (item.templateTheme === "neon-poster") {
    return (
      <div className="relative w-full h-full bg-[#E6FF00] text-[#050505] p-5 sm:p-6 flex flex-col justify-between overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-8 -top-8 w-36 h-36 rounded-full border-[14px] border-[#050505]/10"
        />
        <span className="text-xs font-semibold tracking-wide text-[#050505]/70">
          {item.templateTag ?? item.category}
        </span>
        <div>
          <p className="font-display font-extrabold text-3xl sm:text-4xl leading-[0.9] tracking-tight">
            {headlineLines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </p>
          <p className="mt-2 text-xs font-medium text-[#050505]/75">
            Editable placeholder slot
          </p>
        </div>
      </div>
    );
  }

  if (item.templateTheme === "bold-reel") {
    return (
      <div className="relative w-full h-full bg-designer-grid border border-white/5 p-5 sm:p-6 flex flex-col justify-between overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#E6FF00]/20 to-transparent"
        />
        <span className="text-xs font-medium text-[#E6FF00] relative">
          {item.templateTag ?? item.category}
        </span>
        <div className="relative">
          <p className="font-display font-extrabold text-2xl sm:text-3xl leading-[0.95] tracking-tight text-[#F5F5F0]">
            {headlineLines.map((line, i) => (
              <span key={i} className={i === 1 ? "text-[#E6FF00] mr-1.5" : "mr-1.5"}>
                {line}
              </span>
            ))}
          </p>
          <p className="mt-2 text-xs text-[#C8C8C0]">Upload your design to replace</p>
        </div>
      </div>
    );
  }

  if (item.templateTheme === "split-frame") {
    return (
      <div className="relative w-full h-full bg-[#0C0D0A] flex flex-col justify-between p-5 sm:p-6 overflow-hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 320 180"
          className="absolute inset-0 w-full h-full opacity-35"
          preserveAspectRatio="xMidYMid slice"
        >
          <polygon points="0,180 190,0 320,0 320,180" fill="#E6FF00" fillOpacity="0.16" />
          <line x1="190" y1="0" x2="0" y2="180" stroke="#E6FF00" strokeWidth="2" />
        </svg>
        <span className="relative text-xs font-medium text-[#E6FF00]">
          {item.templateTag ?? item.category}
        </span>
        <p className="relative font-display font-extrabold text-3xl sm:text-4xl leading-[0.92] tracking-tight text-[#F5F5F0]">
          {headlineLines.map((line, i) => (
            <span key={i} className="block">
              {line}
            </span>
          ))}
        </p>
        <span className="relative text-xs text-[#B8B8B0]">Replace with your gaming artwork</span>
      </div>
    );
  }

  if (item.templateTheme === "minimal-quote") {
    return (
      <div className="relative w-full h-full bg-[#11120E] p-5 sm:p-6 flex flex-col justify-between overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute right-5 bottom-5 w-24 h-24 rounded-2xl border border-[#E6FF00]/30 rotate-12"
        />
        <span className="relative text-xs font-medium text-[#B8B8B0]">
          {item.templateTag ?? item.category}
        </span>
        <p className="relative font-display font-extrabold text-3xl sm:text-4xl leading-[0.94] tracking-tight text-[#E6FF00]">
          {headlineLines.map((line, i) => (
            <span key={i} className="block">
              {line}
            </span>
          ))}
        </p>
        <span className="relative text-xs text-[#C8C8C0]">Upload explainer graphic</span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-designer-dots bg-[#0E0F0C] p-5 sm:p-6 flex flex-col justify-between overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute -left-10 -bottom-10 w-36 h-36 rounded-full bg-[#E6FF00]/15 blur-2xl"
      />
      <span className="relative text-xs font-medium text-[#E6FF00]">
        {item.templateTag ?? item.category}
      </span>
      <p className="relative font-display font-extrabold text-3xl sm:text-4xl leading-[0.92] tracking-tight text-[#F5F5F0]">
        {headlineLines.map((line, i) => (
          <span key={i} className="block">
            {line}
          </span>
        ))}
      </p>
      <span className="relative text-xs text-[#B8B8B0]">Drop in your thumbnail design</span>
    </div>
  );
}

function getAspectClass(_aspect: PortfolioItem["aspect"]) {
  // Uniform 16:9 rectangular (Ayatakaar) cards across the gallery
  return "aspect-[16/9]";
}

export default function PortfolioGallery({
  items,
  onReplaceImage,
  onAddProject,
  onDeleteProject,
  onResetDefaults,
  onOpenInStudio,
}: PortfolioGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>("All");
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [addingOpen, setAddingOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] =
    useState<Exclude<PortfolioCategory, "All">>("YouTube Thumbnails");
  const [newImageData, setNewImageData] = useState<string | null>(null);

  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const pendingReplaceIdRef = useRef<string | null>(null);

  const filteredItems =
    activeCategory === "All"
      ? items
      : items.filter((item) => item.category === activeCategory);

  const lightboxIndex = lightboxId
    ? filteredItems.findIndex((i) => i.id === lightboxId)
    : -1;
  const lightboxItem = lightboxIndex >= 0 ? filteredItems[lightboxIndex] : null;

  const triggerReplace = (id: string) => {
    pendingReplaceIdRef.current = id;
    replaceInputRef.current?.click();
  };

  const handleReplaceFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = pendingReplaceIdRef.current;
    e.target.value = "";
    if (!file || !targetId) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onReplaceImage(targetId, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNewFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setNewImageData(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: PortfolioItem = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      subtitle: newImageData ? "Uploaded artwork" : "Editable placeholder slot",
      aspect: "wide",
      imageUrl: newImageData ?? undefined,
      templateTheme: newImageData ? undefined : "creator-grid",
      templateTag: newCategory,
      templateHeadline: newTitle.trim().toUpperCase().slice(0, 14),
      isPlaceholder: !newImageData,
    };
    onAddProject(item);
    setNewTitle("");
    setNewImageData(null);
    setAddingOpen(false);
    setActiveCategory("All");
  };

  const stepLightbox = (dir: -1 | 1) => {
    if (lightboxIndex < 0 || filteredItems.length === 0) return;
    const next = (lightboxIndex + dir + filteredItems.length) % filteredItems.length;
    setLightboxId(filteredItems[next].id);
  };

  return (
    <section id="work" className="bg-[#050505] py-20 sm:py-28 border-b border-white/10">
      {/* Hidden shared file input for replacing any card image */}
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*"
        onChange={handleReplaceFile}
        className="sr-only"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Heading + Gallery Management Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#E6FF00] tracking-wide mb-2">
              Editable Showcase · Upload or Edit Live
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight text-[#F5F5F0]">
              MY CREATIVE WORK
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAddingOpen(true)}
              className="btn-neon inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus size={16} />
              Add Design
            </button>
            <button
              type="button"
              onClick={onResetDefaults}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium border border-white/15 text-[#C8C8C0] hover:border-[#E6FF00] hover:text-[#E6FF00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw size={14} />
              Reset Gallery
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8">
          {PORTFOLIO_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "bg-[#E6FF00] text-[#050505] font-semibold"
                    : "bg-white/[0.04] text-[#C8C8C0] border border-white/10 hover:border-[#E6FF00]/50 hover:text-[#F5F5F0]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Masonry-style Bento Gallery Grid */}
        {filteredItems.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center">
            <p className="text-base text-[#D0D0C8]">
              No designs in this category yet. Upload a design to fill this space.
            </p>
            <button
              type="button"
              onClick={() => setAddingOpen(true)}
              className="mt-4 btn-neon inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            >
              <ImagePlus size={16} />
              Add Design
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className={`group relative rounded-2xl overflow-hidden border border-white/10 bg-[#0C0D0A] transition-all duration-200 hover:border-[#E6FF00]/60 ${getAspectClass(
                  item.aspect,
                )}`}
              >
                {/* Clickable media frame */}
                <button
                  type="button"
                  onClick={() => setLightboxId(item.id)}
                  className="w-full h-full block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E6FF00]"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <TemplateArtwork item={item} />
                  )}
                </button>

                {/* Hover scrim & action bar */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-5 bg-gradient-to-t from-black/92 via-black/60 to-transparent flex flex-col gap-3 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-200">
                  <div>
                    <p className="text-xs text-[#E6FF00] font-medium">{item.category}</p>
                    <h3 className="font-display font-bold text-lg text-[#F5F5F0] leading-snug">
                      {item.title}
                    </h3>
                  </div>

                  <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerReplace(item.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#050505]/85 border border-white/20 text-xs font-medium text-[#F5F5F0] hover:border-[#E6FF00] hover:text-[#E6FF00] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Upload size={12} />
                      Replace
                    </button>

                    {item.imageUrl && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenInStudio(item);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6FF00] text-[#050505] text-xs font-semibold hover:bg-[#f0ff4d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Mic size={12} />
                        Edit Live
                      </button>
                    )}

                    <button
                      type="button"
                      aria-label={`Remove ${item.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteProject(item.id);
                      }}
                      className="ml-auto inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#050505]/85 border border-white/20 text-[#C8C8C0] hover:border-red-400 hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Add New Design Modal */}
      {addingOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add a new portfolio design"
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAddSubmit}
            className="glass-panel rounded-2xl w-full max-w-md p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-[#F5F5F0]">
                Add Portfolio Design
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setAddingOpen(false)}
                className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-[#C8C8C0] hover:text-[#E6FF00] hover:border-[#E6FF00] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-[#C8C8C0] block mb-1.5">
                  Project Title
                </span>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Action Gaming Thumbnail"
                  className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm text-[#F5F5F0] placeholder:text-white/35 focus:outline-none focus:border-[#E6FF00]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#C8C8C0] block mb-1.5">
                  Category
                </span>
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as Exclude<PortfolioCategory, "All">)
                  }
                  className="w-full rounded-xl bg-[#141511] border border-white/15 px-3 py-2.5 text-sm text-[#F5F5F0] focus:outline-none focus:border-[#E6FF00]"
                >
                  {PORTFOLIO_CATEGORIES.filter((c) => c !== "All").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block cursor-pointer">
                <span className="text-xs font-medium text-[#C8C8C0] block mb-1.5">
                  Upload Image
                </span>
                <div className="rounded-xl border border-dashed border-white/25 bg-white/[0.03] hover:border-[#E6FF00] transition-colors p-4 text-center">
                  {newImageData ? (
                    <img
                      src={newImageData}
                      alt="Preview upload"
                      className="w-full max-h-40 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-xs text-[#B8B8B0]">
                      <ImagePlus size={20} className="text-[#E6FF00]" />
                      <span>Click to choose PNG, JPG, or WebP</span>
                    </div>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleNewFile}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAddingOpen(false)}
                className="px-4 py-2 rounded-full text-xs font-medium text-[#C8C8C0] hover:text-[#F5F5F0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-neon px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
              >
                Save to Gallery
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Fullscreen Lightbox Viewer */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          className="fixed inset-0 z-[80] bg-black/95 backdrop-blur-lg flex flex-col p-4 sm:p-8"
        >
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <p className="text-xs text-[#E6FF00] font-medium">{lightboxItem.category}</p>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#F5F5F0]">
                {lightboxItem.title}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => triggerReplace(lightboxItem.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/20 text-xs font-medium text-[#F5F5F0] hover:border-[#E6FF00] hover:text-[#E6FF00] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Upload size={13} />
                Replace
              </button>
              {lightboxItem.imageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    const target = lightboxItem;
                    setLightboxId(null);
                    onOpenInStudio(target);
                  }}
                  className="btn-neon inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Mic size={13} />
                  Point &amp; Speak Edit
                </button>
              )}
              <button
                type="button"
                aria-label="Close viewer"
                onClick={() => setLightboxId(null)}
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-[#F5F5F0] hover:border-[#E6FF00] hover:text-[#E6FF00] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="relative flex-1 min-h-0 flex items-center justify-center">
            {filteredItems.length > 1 && (
              <button
                type="button"
                aria-label="Previous design"
                onClick={() => stepLightbox(-1)}
                className="absolute left-1 sm:left-4 z-10 w-11 h-11 rounded-full bg-black/70 border border-white/20 flex items-center justify-center text-[#F5F5F0] hover:border-[#E6FF00] hover:text-[#E6FF00] cursor-pointer"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <div className="w-full h-full max-w-5xl flex items-center justify-center">
              {lightboxItem.imageUrl ? (
                <img
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-full object-contain rounded-2xl border border-white/10"
                />
              ) : (
                <div className="w-full max-w-3xl aspect-[16/9] rounded-2xl overflow-hidden border border-white/15">
                  <TemplateArtwork item={lightboxItem} />
                </div>
              )}
            </div>

            {filteredItems.length > 1 && (
              <button
                type="button"
                aria-label="Next design"
                onClick={() => stepLightbox(1)}
                className="absolute right-1 sm:right-4 z-10 w-11 h-11 rounded-full bg-black/70 border border-white/20 flex items-center justify-center text-[#F5F5F0] hover:border-[#E6FF00] hover:text-[#E6FF00] cursor-pointer"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
