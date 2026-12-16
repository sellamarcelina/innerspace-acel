import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Star,
} from 'lucide-react';
import { ScheduleCard } from '../components/ScheduleCard';
import { StudioImage } from '../components/StudioImage';
import { useStudio } from '../context/StudioContext';
import { STUDIO_IMAGES } from '../data/seedData';
import { PageRoute } from '../types/workshop';
import { formatIDR } from '../utils/formatters';

interface HomePageProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onBookSession: (workshopId: string, sessionId?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onBookSession }) => {
  const { db, getSessionAvailability } = useStudio();
  const [openFaqId, setOpenFaqId] = useState<string | null>(db.faqs[0]?.id ?? null);

  const activeWorkshops = db.workshops.filter((w) => w.isActive);
  const featuredWorkshops = activeWorkshops.slice(0, 3);
  const upcomingSessions = db.sessions
    .filter((s) => activeWorkshops.some((w) => w.id === s.workshopId))
    .slice(0, 4);

  const whyJoinReasons = [
    {
      number: '01',
      title: 'Beginner-Friendly Mentoring',
      body: 'Tidak perlu pengalaman baking sebelumnya. Mentor kami membimbing setiap langkah dengan santai dan menyenangkan.',
    },
    {
      number: '02',
      title: 'All Ingredients & Tools Provided',
      body: 'Mulai dari cream cheese pilihan, Biscoff spread, mixer, hingga celemek linen sudah tersiap rapi di meja Anda.',
    },
    {
      number: '03',
      title: 'Intimate Small-Batch Studio',
      body: 'Maksimal 8–10 peserta per sesi agar suasana tetap akrab, personal, dan setiap peserta mendapat pendampingan optimal.',
    },
    {
      number: '04',
      title: 'Take Home Your Creation',
      body: 'Bawa pulang cheesecake utuh hasil karya Anda dalam box eksklusif INNERSPACE beserta kartu resep untuk dicoba ulang.',
    },
  ];

  const experienceSteps = [
    {
      step: 'Step 01',
      title: 'Welcome & Apron Fitting',
      detail: 'Tiba di studio bernuansa hangat, memilih celemek linen, dan mencicipi welcome drink ringan sebelum kelas dimulai.',
    },
    {
      step: 'Step 02',
      title: 'Cheesecake Craft & Mixing',
      detail: 'Mempelajari rasio bahan, teknik mengaduk cream cheese agar halus tanpa retak, dan mencetak dasar biskuit.',
    },
    {
      step: 'Step 03',
      title: 'Glazing & Playful Styling',
      detail: 'Menuang lelehan karamel atau berry swirl, lalu menghias cheesecake dengan topping pilihan sesuai gaya Anda.',
    },
    {
      step: 'Step 04',
      title: 'Packaging & Studio Moments',
      detail: 'Mengabadikan foto karya Anda di sudut studio berjendela cahaya alami sebelum mengemasnya dengan pita olive.',
    },
  ];

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#f6f0e8] pt-10 pb-16 lg:pt-16 lg:pb-24">
        {/* Organic soft decorative accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#dce8b8]/55 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 w-80 h-80 rounded-full bg-[#f3a2c4]/30 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Hero Editorial Copy */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#5e8a17] tracking-wide">
                INNERSPACE Creative Dessert Studio · Jakarta
              </p>

              <h1
                className="mt-4 font-serif font-bold text-[#22261c] leading-[1.08] tracking-tight text-balance"
                style={{ fontSize: 'clamp(2.5rem, 4.5vw, 3.85rem)' }}
              >
                A Little Space to Create Something Sweet.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#59604d] leading-relaxed max-w-xl">
                Learn, bake, and create your own cheesecake experience with INNERSPACE.
                Ruang kreatif yang hangat untuk melambat sejenak, belajar teknik pastry, dan pulang membawa karya manis buatan sendiri.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('booking')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold transition-colors shadow-sm whitespace-nowrap"
                >
                  <span>Join Our Workshop</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('workshop')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-[#d94d86] text-[#d94d86] hover:bg-[#f3a2c4]/25 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Discover More</span>
                </button>
              </div>

              <div className="mt-10 pt-8 border-t border-[#22261c]/10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[#59604d]">
                <div>
                  <span className="font-serif text-xl font-bold text-[#22261c] tabular-nums">
                    {activeWorkshops.length}
                  </span>{' '}
                  Signature Classes
                </div>
                <span aria-hidden="true" className="text-[#22261c]/20">
                  ·
                </span>
                <div>
                  <span className="font-serif text-xl font-bold text-[#22261c] tabular-nums">
                    8–10
                  </span>{' '}
                  Seats Per Batch
                </div>
                <span aria-hidden="true" className="text-[#22261c]/20">
                  ·
                </span>
                <div>
                  <span className="font-serif text-xl font-bold text-[#5e8a17]">100%</span>{' '}
                  Hands-On Baking
                </div>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-6 flex items-stretch">
              <div className="relative w-full rounded-[2rem] overflow-hidden bg-[#dce8b8]/60 p-3 sm:p-4 border border-[#22261c]/10">
                <div className="relative h-full min-h-[320px] sm:min-h-[420px] rounded-[1.5rem] overflow-hidden">
                  <StudioImage
                    src={STUDIO_IMAGES.lotus}
                    alt="Handcrafted Lotus Biscoff Cheesecake at INNERSPACE Studio"
                    className="w-full h-full object-cover"
                    fallbackTitle="Lotus Cheesecake Workshop"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#22261c]/80 via-[#22261c]/35 to-transparent p-6 text-[#f6f0e8]">
                    <p className="text-xs font-medium text-[#dce8b8]">
                      Featured Class · Beginner Friendly
                    </p>
                    <p className="font-serif text-xl sm:text-2xl font-semibold mt-1">
                      Lotus Cheesecake Workshop
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT INNERSPACE */}
      <section className="py-16 lg:py-24 bg-[#dce8b8]/55 border-y border-[#22261c]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-[2rem] overflow-hidden border border-[#22261c]/10 shadow-sm aspect-16/10 bg-[#f6f0e8]">
                <StudioImage
                  src={STUDIO_IMAGES.studio}
                  alt="Participants baking together inside sunlit INNERSPACE creative studio"
                  className="w-full h-full"
                  fallbackTitle="INNERSPACE Workshop Studio"
                />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-5">
              <p className="text-sm font-semibold text-[#5e8a17]">About INNERSPACE</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#22261c] leading-tight text-balance">
                More Than a Baking Class — It’s Your Creative Pause.
              </h2>
              <p className="text-[#59604d] leading-relaxed">
                INNERSPACE lahir dari ide sederhana: menyediakan sebuah ruang kecil yang hangat di tengah kesibukan kota, di mana siapa pun bisa mencoba pengalaman membuat cheesecake dari nol tanpa rasa canggung.
              </p>
              <p className="text-[#59604d] leading-relaxed">
                Dengan meja kayu komunal, cahaya studio yang lembut, dan mentor yang ramah, setiap sesi menjadi momen penuh tawa, aroma karamel panggang, dan kebanggaan membawa pulang dessert cantik karya sendiri.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#5e8a17] hover:text-[#4b7011] transition-colors"
                >
                  <span>Read Our Full Story</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHY JOIN OUR WORKSHOP */}
      <section className="py-16 lg:py-24 bg-[#f6f0e8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#d94d86]">Why Join Our Workshop?</p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c] text-balance">
              Dirancang Agar Setiap Pemula Merasa Seperti Pastry Creator.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyJoinReasons.map((item) => (
              <div
                key={item.number}
                className="rounded-3xl bg-white/75 border border-[#22261c]/10 p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-sm font-semibold text-[#5e8a17]">
                    {item.number}.
                  </span>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-[#22261c]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm text-[#59604d] leading-relaxed">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. OUR WORKSHOP EXPERIENCE */}
      <section className="py-16 lg:py-24 bg-[#ede4d8]/65 border-y border-[#22261c]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <p className="text-sm font-semibold text-[#5e8a17]">Our Workshop Experience</p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c] text-balance">
                Dari Bahan Segar Hingga Siap Dibawa Pulang.
              </h2>
              <p className="mt-4 text-[#59604d] leading-relaxed">
                Setiap sesi berdurasi 2,5 hingga 3 jam disusun dengan alur yang santai namun terstruktur sehingga Anda menikmati proses kreatifnya tanpa terburu-buru.
              </p>
              <div className="mt-8 rounded-3xl overflow-hidden border border-[#22261c]/10 aspect-4/3 bg-white">
                <StudioImage
                  src={STUDIO_IMAGES.piping}
                  alt="Hands piping cheesecake cream during workshop"
                  className="w-full h-full"
                  fallbackTitle="Hands-On Piping Technique"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {experienceSteps.map((exp, idx) => (
                <div
                  key={exp.step}
                  className={`rounded-3xl p-6 sm:p-7 border border-[#22261c]/10 ${
                    idx % 2 === 0 ? 'bg-[#f6f0e8]' : 'bg-[#dce8b8]/45'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#d94d86]">{exp.step}</p>
                  <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#22261c]">
                    {exp.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-[#59604d] leading-relaxed">
                    {exp.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURED CHEESECAKE */}
      <section className="py-16 lg:py-24 bg-[#f6f0e8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#5e8a17]">Featured Cheesecake</p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
                Signature Classes to Explore
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('workshop')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#d94d86] hover:text-[#b93a6e] transition-colors whitespace-nowrap"
            >
              <span>View All Workshops</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-7">
            {featuredWorkshops.map((ws) => {
              const relatedSessions = db.sessions.filter((s) => s.workshopId === ws.id);
              const openCount = relatedSessions.filter((s) => {
                const avail = getSessionAvailability(s.id);
                return avail.status === 'Available' || avail.status === 'Almost Full';
              }).length;

              return (
                <article
                  key={ws.id}
                  className="group rounded-3xl bg-white/85 border border-[#22261c]/10 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1 shadow-xs"
                >
                  <div>
                    <div className="aspect-4/3 overflow-hidden bg-[#ede4d8]">
                      <StudioImage
                        src={ws.imageUrl}
                        alt={ws.title}
                        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                        fallbackTitle={ws.title}
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs text-[#59604d]">
                        <span>{ws.level}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ws.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span>{openCount} jadwal aktif</span>
                      </div>
                      <h3 className="mt-2 font-serif text-2xl font-semibold text-[#22261c]">
                        {ws.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#59604d] leading-relaxed line-clamp-3">
                        {ws.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-4 border-t border-[#22261c]/10 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#59604d]">Ticket Price</p>
                      <p className="text-lg font-bold text-[#22261c] tabular-nums">
                        {formatIDR(ws.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBookSession(ws.id)}
                      className="px-4 py-2.5 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      Book Class
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. WORKSHOP SCHEDULE */}
      <section className="py-16 lg:py-24 bg-[#dce8b8]/45 border-y border-[#22261c]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#5e8a17]">Workshop Schedule</p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
                Pilih Jadwal Terdekat & Amankan Kursi
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('workshop', 'schedule-section')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#5e8a17] hover:text-[#4b7011] whitespace-nowrap"
            >
              <span>See All Schedules</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingSessions.map((session) => {
              const workshop = db.workshops.find((w) => w.id === session.workshopId);
              if (!workshop) return null;
              return (
                <ScheduleCard
                  key={session.id}
                  session={session}
                  workshop={workshop}
                  onBookSession={onBookSession}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. GALLERY PREVIEW */}
      <section className="py-16 lg:py-24 bg-[#f6f0e8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#d94d86]">Studio Gallery</p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
                Momen Manis di Meja Workshop
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#d94d86] hover:text-[#b93a6e] whitespace-nowrap"
            >
              <span>Explore Full Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {db.gallery.slice(0, 6).map((item) => (
              <figure
                key={item.id}
                className="group rounded-3xl overflow-hidden bg-white/80 border border-[#22261c]/10"
              >
                <div className="aspect-4/3 overflow-hidden bg-[#ede4d8]">
                  <StudioImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                    fallbackTitle={item.title}
                  />
                </div>
                <figcaption className="p-4">
                  <p className="text-xs text-[#5e8a17] font-medium">{item.category}</p>
                  <p className="font-serif text-lg font-semibold text-[#22261c] mt-0.5">
                    {item.title}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS */}
      <section className="py-16 lg:py-24 bg-[#f3a2c4]/20 border-y border-[#22261c]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#d94d86]">Testimonials</p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
              Cerita Dari Peserta INNERSPACE
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {db.testimonials.slice(0, 3).map((item) => (
              <blockquote
                key={item.id}
                className="rounded-3xl bg-[#f6f0e8] border border-[#22261c]/10 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#d94d86]" aria-label={`${item.rating} stars`}>
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm sm:text-base text-[#22261c] leading-relaxed">
                    “{item.quote}”
                  </p>
                </div>

                <footer className="mt-6 pt-4 border-t border-[#22261c]/10">
                  <p className="font-semibold text-sm text-[#22261c]">{item.name}</p>
                  <p className="text-xs text-[#59604d] mt-0.5">
                    {item.role} · {item.workshopTitle}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FAQ PREVIEW */}
      <section className="py-16 lg:py-24 bg-[#f6f0e8]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold text-[#5e8a17]">Frequently Asked Questions</p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
              Pertanyaan yang Sering Ditanyakan
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {db.faqs.slice(0, 5).map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-white/80 border border-[#22261c]/10 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#dce8b8]/25 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#22261c]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#5e8a17] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-[#59604d] leading-relaxed border-t border-[#22261c]/5">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => onNavigate('contact', 'faq-section')}
              className="text-sm font-semibold text-[#5e8a17] hover:underline"
            >
              Lihat semua pertanyaan & kebijakan studio →
            </button>
          </div>
        </div>
      </section>

      {/* 10. CONTACT & STUDIO CTA BANNER */}
      <section className="py-16 bg-[#dce8b8] border-t border-[#22261c]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[2rem] bg-[#f6f0e8] border border-[#22261c]/10 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-sm font-semibold text-[#d94d86]">Visit Our Studio</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#22261c] text-balance">
                Ready to Bake Something Sweet With Us?
              </h2>
              <p className="text-sm sm:text-base text-[#59604d] max-w-xl leading-relaxed">
                Daftar untuk sesi individu, ajak sahabat, atau hubungi tim kami untuk private group workshop.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('booking')}
                  className="px-6 py-3 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Book a Class Now
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('participant')}
                  className="px-6 py-3 rounded-xl border border-[#22261c]/20 hover:bg-[#ede4d8] text-[#22261c] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Cek Status Booking
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3 text-sm text-[#22261c] border-t lg:border-t-0 lg:border-l border-[#22261c]/10 pt-6 lg:pt-0 lg:pl-8">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#5e8a17] shrink-0 mt-1" />
                <span>{db.settings.studioAddress}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#5e8a17] shrink-0" />
                <span>{db.settings.whatsapp}</span>
              </div>
              <div className="flex items-center gap-3">
                <Instagram className="w-4 h-4 text-[#d94d86] shrink-0" />
                <span>{db.settings.instagram}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#5e8a17] shrink-0" />
                <span>{db.settings.email}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
