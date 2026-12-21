import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import AboutSkillsServices from "./components/AboutSkillsServices";
import PortfolioGallery from "./components/PortfolioGallery";
import ContactFooter from "./components/ContactFooter";
import LiveEditStudio from "./components/LiveEditStudio";
import { DEFAULT_CONTACT_LINKS, INITIAL_PORTFOLIO_ITEMS } from "./data/portfolioData";
import type { ContactLinks, PortfolioItem } from "./types";

const PORTFOLIO_STORAGE_KEY = "sanskar_portfolio_items_v1";
const CONTACTS_STORAGE_KEY = "sanskar_contact_links_v1";

function loadStoredItems(): PortfolioItem[] {
  try {
    const raw = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return INITIAL_PORTFOLIO_ITEMS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PORTFOLIO_ITEMS;
  } catch {
    return INITIAL_PORTFOLIO_ITEMS;
  }
}

function loadStoredContacts(): ContactLinks {
  try {
    const raw = localStorage.getItem(CONTACTS_STORAGE_KEY);
    if (!raw) return DEFAULT_CONTACT_LINKS;
    const parsed = JSON.parse(raw) as Partial<ContactLinks>;
    const merged: ContactLinks = { ...DEFAULT_CONTACT_LINKS, ...parsed };
    if (
      !merged.instagram ||
      merged.instagram === "https://instagram.com/your_instagram_handle"
    ) {
      merged.instagram = DEFAULT_CONTACT_LINKS.instagram;
    }
    if (
      !merged.instagramHandle ||
      merged.instagramHandle === "@your_instagram_handle"
    ) {
      merged.instagramHandle = DEFAULT_CONTACT_LINKS.instagramHandle;
    }
    if (!merged.email || merged.email === "your.email@example.com") {
      merged.email = DEFAULT_CONTACT_LINKS.email;
    }
    if (!merged.whatsapp || merged.whatsapp === "https://wa.me/000000000000") {
      merged.whatsapp = DEFAULT_CONTACT_LINKS.whatsapp;
    }
    if (!merged.whatsappLabel || merged.whatsappLabel === "+00 00000 00000") {
      merged.whatsappLabel = DEFAULT_CONTACT_LINKS.whatsappLabel;
    }
    return merged;
  } catch {
    return DEFAULT_CONTACT_LINKS;
  }
}

export default function App() {
  const [items, setItems] = useState<PortfolioItem[]>(loadStoredItems);
  const [contacts, setContacts] = useState<ContactLinks>(loadStoredContacts);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioInitialItem, setStudioInitialItem] = useState<PortfolioItem | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors on very large base64 uploads
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(contacts));
    } catch {
      // ignore storage errors
    }
  }, [contacts]);

  const handleReplaceImage = (id: string, dataUrl: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              imageUrl: dataUrl,
              subtitle: "Custom uploaded design",
              isPlaceholder: false,
            }
          : item,
      ),
    );
  };

  const handleAddProject = (item: PortfolioItem) => {
    setItems((prev) => [item, ...prev]);
  };

  const handleDeleteProject = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetDefaults = () => {
    setItems(INITIAL_PORTFOLIO_ITEMS);
    try {
      localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const openStudio = (item?: PortfolioItem) => {
    const firstWithImage = items.find((i) => Boolean(i.imageUrl)) ?? null;
    setStudioInitialItem(item ?? firstWithImage);
    setStudioOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F0]">
      <Navbar onOpenStudio={() => openStudio()} />

      <main>
        <HeroSection onOpenStudio={() => openStudio()} />
        <AboutSkillsServices onOpenStudio={() => openStudio()} />
        <PortfolioGallery
          items={items}
          onReplaceImage={handleReplaceImage}
          onAddProject={handleAddProject}
          onDeleteProject={handleDeleteProject}
          onResetDefaults={handleResetDefaults}
          onOpenInStudio={(item) => openStudio(item)}
        />
        <ContactFooter contacts={contacts} onUpdateContacts={setContacts} />
      </main>

      <LiveEditStudio
        open={studioOpen}
        initialItem={studioInitialItem}
        availableItems={items}
        onClose={() => setStudioOpen(false)}
        onSaveToPortfolio={handleReplaceImage}
      />
    </div>
  );
}
