import { useState } from "react";
import { ArrowUpRight, Check, Instagram, Mail, MessageCircle, Pencil } from "lucide-react";
import type { ContactLinks } from "../types";

interface ContactFooterProps {
  contacts: ContactLinks;
  onUpdateContacts: (next: ContactLinks) => void;
}

export default function ContactFooter({ contacts, onUpdateContacts }: ContactFooterProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ContactLinks>(contacts);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateContacts({
      instagram: draft.instagram.trim() || contacts.instagram,
      instagramHandle: draft.instagramHandle.trim() || contacts.instagramHandle,
      email: draft.email.trim() || contacts.email,
      whatsapp: draft.whatsapp.trim() || contacts.whatsapp,
      whatsappLabel: draft.whatsappLabel.trim() || contacts.whatsappLabel,
    });
    setEditing(false);
  };

  return (
    <>
      <section
        id="contact"
        className="relative bg-designer-grid py-20 sm:py-28 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/2 -translate-x-1/2 w-[560px] h-[340px] rounded-full bg-[#E6FF00]/[0.08] blur-[120px]"
        />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 relative">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl space-y-4">
              <p className="text-xs font-medium text-[#E6FF00] tracking-wide">
                Start a Conversation
              </p>
              <h2 className="font-display font-extrabold text-4xl sm:text-6xl tracking-tight leading-[0.96] text-[#F5F5F0]">
                LET&apos;S WORK TOGETHER
              </h2>
              <p className="text-base sm:text-lg text-[#C8C8C0] leading-relaxed">
                Have a project in mind? Let&apos;s create something amazing together.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setDraft(contacts);
                setEditing((p) => !p);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/15 text-xs font-medium text-[#D0D0C8] hover:border-[#E6FF00] hover:text-[#E6FF00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Pencil size={13} />
              {editing ? "Close Editor" : "Edit Contact Links"}
            </button>
          </div>

          {editing && (
            <form
              onSubmit={handleSave}
              className="glass-panel rounded-2xl p-6 mb-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              <label className="block">
                <span className="text-xs text-[#B8B8B0] block mb-1">Instagram URL</span>
                <input
                  type="text"
                  value={draft.instagram}
                  onChange={(e) => setDraft({ ...draft, instagram: e.target.value })}
                  className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-sm text-[#F5F5F0] focus:outline-none focus:border-[#E6FF00]"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#B8B8B0] block mb-1">Instagram Handle</span>
                <input
                  type="text"
                  value={draft.instagramHandle}
                  onChange={(e) => setDraft({ ...draft, instagramHandle: e.target.value })}
                  className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-sm text-[#F5F5F0] focus:outline-none focus:border-[#E6FF00]"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#B8B8B0] block mb-1">Email Address</span>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-sm text-[#F5F5F0] focus:outline-none focus:border-[#E6FF00]"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#B8B8B0] block mb-1">WhatsApp Link</span>
                <input
                  type="text"
                  value={draft.whatsapp}
                  onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
                  className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-sm text-[#F5F5F0] focus:outline-none focus:border-[#E6FF00]"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#B8B8B0] block mb-1">WhatsApp Display</span>
                <input
                  type="text"
                  value={draft.whatsappLabel}
                  onChange={(e) => setDraft({ ...draft, whatsappLabel: e.target.value })}
                  className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-sm text-[#F5F5F0] focus:outline-none focus:border-[#E6FF00]"
                />
              </label>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="btn-neon w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                >
                  <Check size={15} />
                  Save Details
                </button>
              </div>
            </form>
          )}

          {/* 3 Contact Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <a
              href={contacts.instagram}
              target="_blank"
              rel="noreferrer"
              className="group glass-panel rounded-2xl p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-[#E6FF00]/60"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="w-11 h-11 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-[#E6FF00] group-hover:bg-[#E6FF00] group-hover:text-[#050505] transition-colors">
                  <Instagram size={20} />
                </div>
                <ArrowUpRight
                  size={18}
                  className="text-white/30 group-hover:text-[#E6FF00] transition-colors"
                />
              </div>
              <div>
                <p className="text-xs text-[#B8B8B0] mb-1">Instagram Contact</p>
                <p className="font-display font-bold text-xl text-[#F5F5F0] break-all">
                  {contacts.instagramHandle}
                </p>
              </div>
            </a>

            <a
              href={`mailto:${contacts.email}`}
              className="group glass-panel rounded-2xl p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-[#E6FF00]/60"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="w-11 h-11 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-[#E6FF00] group-hover:bg-[#E6FF00] group-hover:text-[#050505] transition-colors">
                  <Mail size={20} />
                </div>
                <ArrowUpRight
                  size={18}
                  className="text-white/30 group-hover:text-[#E6FF00] transition-colors"
                />
              </div>
              <div>
                <p className="text-xs text-[#B8B8B0] mb-1">Email Contact</p>
                <p className="font-display font-bold text-xl text-[#F5F5F0] break-all">
                  {contacts.email}
                </p>
              </div>
            </a>

            <a
              href={contacts.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="group glass-panel rounded-2xl p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-[#E6FF00]/60"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="w-11 h-11 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-[#E6FF00] group-hover:bg-[#E6FF00] group-hover:text-[#050505] transition-colors">
                  <MessageCircle size={20} />
                </div>
                <ArrowUpRight
                  size={18}
                  className="text-white/30 group-hover:text-[#E6FF00] transition-colors"
                />
              </div>
              <div>
                <p className="text-xs text-[#B8B8B0] mb-1">WhatsApp Contact</p>
                <p className="font-display font-bold text-xl text-[#F5F5F0] tabular-nums">
                  {contacts.whatsappLabel}
                </p>
              </div>
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[#050505] border-t border-white/10 py-8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9E9E96]">
          <p className="font-display font-bold text-sm text-[#F5F5F0]">
            SANSKAR <span className="text-[#9E9E96] font-sans font-normal">· Graphic Designer &amp; Thumbnail Designer</span>
          </p>
          <div className="flex items-center gap-6">
            <a href="#about" className="hover:text-[#E6FF00] transition-colors">
              About
            </a>
            <a href="#skills" className="hover:text-[#E6FF00] transition-colors">
              Skills
            </a>
            <a href="#services" className="hover:text-[#E6FF00] transition-colors">
              Services
            </a>
            <a href="#work" className="hover:text-[#E6FF00] transition-colors">
              Work
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
