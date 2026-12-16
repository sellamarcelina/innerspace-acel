import React from 'react';
import { ArrowRight, Heart, Sparkles, Users, Utensils } from 'lucide-react';
import { StudioImage } from '../components/StudioImage';
import { STUDIO_IMAGES } from '../data/seedData';
import { PageRoute } from '../types/workshop';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const values = [
    {
      icon: <Heart className="w-5 h-5 text-[#d94d86]" />,
      title: 'Warm & Welcoming Space',
      description:
        'Kami percaya proses belajar terbaik lahir dari suasana yang ramah, bebas tekanan, dan membuat setiap peserta merasa diterima sejak langkah pertama.',
    },
    {
      icon: <Utensils className="w-5 h-5 text-[#5e8a17]" />,
      title: 'Craftsmanship Made Simple',
      description:
        'Teknik pastry profesional kami kemas menjadi langkah-langkah yang praktis, terukur, dan menyenangkan bagi pemula maupun pencinta baking.',
    },
    {
      icon: <Users className="w-5 h-5 text-[#5e8a17]" />,
      title: 'Shared Creative Joy',
      description:
        'Workshop di meja komunal mempertemukan teman baru, pasangan, dan tim kerja dalam aktivitas penuh tawa serta kolaborasi kreatif.',
    },
    {
      icon: <Sparkles className="w-5 h-5 text-[#d94d86]" />,
      title: 'Memorable Aesthetic Keepsakes',
      description:
        'Setiap cheesecake tidak hanya lezat dinikmati, tapi juga dikemas indah bersama kartu resep agar momen manis terus berlanjut di rumah.',
    },
  ];

  return (
    <div className="bg-[#f6f0e8]">
      {/* Editorial Intro */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-[#5e8a17]">About INNERSPACE</p>
            <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-bold text-[#22261c] leading-tight text-balance">
              A Little Space to Create Something Sweet.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#59604d] leading-relaxed">
              INNERSPACE adalah creative workshop studio yang berfokus pada seni pembuatan cheesecake. Kami merancang kelas hands-on yang menggabungkan kehangatan studio kue modern, bahan baku berkualitas, serta pengalaman sosial yang menyegarkan.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-8 rounded-[2rem] overflow-hidden border border-[#22261c]/10 aspect-16/10 bg-[#ede4d8]">
              <StudioImage
                src={STUDIO_IMAGES.studio}
                alt="INNERSPACE sunlit workshop studio interior"
                className="w-full h-full"
                fallbackTitle="INNERSPACE Studio Space"
              />
            </div>
            <div className="lg:col-span-4 rounded-[2rem] bg-[#dce8b8]/70 border border-[#22261c]/10 p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#5e8a17]">Konsep Workshop</p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#22261c]">
                  Slow Down, Bake Fresh, Bring Home Joy.
                </h2>
                <p className="mt-4 text-sm text-[#22261c]/80 leading-relaxed">
                  Berbeda dari kursus kue konvensional yang kaku, INNERSPACE hadir sebagai ruang ekspresi kreatif. Setiap meja dilengkapi timbangan, mangkuk keramik, hingga topping bar agar Anda bebas bereksperimen.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('workshop')}
                className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Explore Classes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Purpose & Participant Experience */}
      <section className="py-16 lg:py-20 bg-[#ede4d8]/65 border-y border-[#22261c]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 rounded-[2rem] overflow-hidden border border-[#22261c]/10 aspect-4/3 bg-white">
            <StudioImage
              src={STUDIO_IMAGES.packaging}
              alt="Finished cheesecake packaged in ribbon box with recipe card"
              className="w-full h-full"
              fallbackTitle="Take-Home Packaging"
            />
          </div>
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-sm font-semibold text-[#d94d86]">Tujuan & Pengalaman Peserta</p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
                Apa yang Akan Anda Rasakan di Setiap Sesi?
              </h2>
            </div>
            <p className="text-[#59604d] leading-relaxed">
              Tujuan utama kami adalah membantu setiap peserta—termasuk yang belum pernah menyentuh mixer—memahami dasar-dasar tekstur cheesecake, teknik penakaran yang tepat, serta seni menghias dessert secara estetis.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl bg-[#f6f0e8] border border-[#22261c]/10 p-5">
                <p className="font-serif text-lg font-semibold text-[#22261c]">
                  Guided From Scratch
                </p>
                <p className="mt-1.5 text-sm text-[#59604d]">
                  Belajar menyiapkan remahan biskuit, mengocok cream cheese lembut, hingga teknik glaze.
                </p>
              </div>
              <div className="rounded-2xl bg-[#f6f0e8] border border-[#22261c]/10 p-5">
                <p className="font-serif text-lg font-semibold text-[#22261c]">
                  Curated Studio Moments
                </p>
                <p className="mt-1.5 text-sm text-[#59604d]">
                  Waktu khusus untuk memotret hasil kreasi, bercengkerama, dan mengemas kue cantik Anda.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Values */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#5e8a17]">Our Values</p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
              Nilai & Keunikan INNERSPACE
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {values.map((val) => (
              <div
                key={val.title}
                className="rounded-3xl bg-white/80 border border-[#22261c]/10 p-7 flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#f6f0e8] border border-[#22261c]/10 flex items-center justify-center shrink-0">
                  {val.icon}
                </div>
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#22261c]">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#59604d] leading-relaxed">
                    {val.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
