import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { StudioImage } from '../components/StudioImage';
import { useStudio } from '../context/StudioContext';
import { GalleryCategory, GalleryItem } from '../types/workshop';

export const GalleryPage: React.FC = () => {
  const { db } = useStudio();
  const [activeCategory, setActiveCategory] = useState<'All' | GalleryCategory>('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const categories: ('All' | GalleryCategory)[] = [
    'All',
    'Process',
    'Creations',
    'Atmosphere',
    'Behind the Scenes',
  ];

  const items =
    activeCategory === 'All'
      ? db.gallery
      : db.gallery.filter((item) => item.category === activeCategory);

  return (
    <div className="bg-[#f6f0e8]">
      {/* Header */}
      <section className="pt-14 pb-12 bg-[#f3a2c4]/25 border-b border-[#22261c]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#d94d86]">Gallery & Stories</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-bold text-[#22261c]">
            Proses Kreatif & Hasil Karya Peserta
          </h1>
          <p className="mt-4 text-base text-[#59604d] max-w-2xl leading-relaxed">
            Intip momen hangat di balik meja studio INNERSPACE, teknik dekorasi cheesecake, hingga hasil karya peserta yang siap dibawa pulang.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-[#5e8a17] text-white'
                    : 'bg-[#f6f0e8] border border-[#22261c]/10 text-[#22261c] hover:bg-[#dce8b8]'
                }`}
              >
                {cat === 'All' ? 'Semua Dokumentasi' : cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {items.length === 0 ? (
            <div className="rounded-3xl bg-white/80 border border-[#22261c]/10 p-12 text-center">
              <p className="font-serif text-2xl text-[#22261c]">Belum ada foto di kategori ini.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="text-left group rounded-3xl bg-white/85 border border-[#22261c]/10 overflow-hidden transition-transform duration-200 hover:-translate-y-1 shadow-xs"
                >
                  <div className="aspect-4/3 overflow-hidden bg-[#ede4d8]">
                    <StudioImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                      fallbackTitle={item.title}
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-semibold text-[#5e8a17]">{item.category}</p>
                    <h2 className="mt-1 font-serif text-xl font-semibold text-[#22261c]">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#59604d] leading-relaxed">
                      {item.caption}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Full Testimonials Section */}
      <section className="py-16 lg:py-20 bg-[#dce8b8]/45 border-t border-[#22261c]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#5e8a17]">Participant Testimonials</p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
              Pengalaman Manis Dari Mereka yang Pernah Bergabung
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {db.testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="rounded-3xl bg-[#f6f0e8] border border-[#22261c]/10 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#d94d86]">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm sm:text-base text-[#22261c] leading-relaxed">
                    “{t.quote}”
                  </p>
                </div>
                <footer className="mt-6 pt-4 border-t border-[#22261c]/10">
                  <p className="font-semibold text-sm text-[#22261c]">{t.name}</p>
                  <p className="text-xs text-[#59604d] mt-0.5">
                    {t.role} · {t.workshopTitle}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22261c]/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-3xl w-full rounded-3xl bg-[#f6f0e8] overflow-hidden shadow-2xl border border-[#22261c]/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-16/10 bg-[#ede4d8]">
              <StudioImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                className="w-full h-full"
                fallbackTitle={lightboxItem.title}
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-[#22261c]/70 text-white hover:bg-[#22261c] transition-colors"
                aria-label="Close photo preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-xs font-semibold text-[#5e8a17]">{lightboxItem.category}</p>
              <h3 className="mt-1 font-serif text-2xl font-bold text-[#22261c]">
                {lightboxItem.title}
              </h3>
              <p className="mt-2 text-sm text-[#59604d]">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
