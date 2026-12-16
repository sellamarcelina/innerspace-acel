import React, { useMemo, useState } from 'react';
import { Check, Clock, Sparkles } from 'lucide-react';
import { ScheduleCard } from '../components/ScheduleCard';
import { StudioImage } from '../components/StudioImage';
import { useStudio } from '../context/StudioContext';
import { formatIDR } from '../utils/formatters';

interface WorkshopPageProps {
  onBookSession: (workshopId: string, sessionId?: string) => void;
}

export const WorkshopPage: React.FC<WorkshopPageProps> = ({ onBookSession }) => {
  const { db, getSessionAvailability } = useStudio();
  const activeWorkshops = db.workshops.filter((w) => w.isActive);

  const [selectedWorkshopFilter, setSelectedWorkshopFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open'>('all');

  const filteredSessions = useMemo(() => {
    return db.sessions
      .filter((s) => activeWorkshops.some((w) => w.id === s.workshopId))
      .filter((s) =>
        selectedWorkshopFilter === 'all' ? true : s.workshopId === selectedWorkshopFilter
      )
      .filter((s) => {
        if (statusFilter === 'all') return true;
        const avail = getSessionAvailability(s.id);
        return avail.status === 'Available' || avail.status === 'Almost Full';
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [activeWorkshops, db.sessions, getSessionAvailability, selectedWorkshopFilter, statusFilter]);

  return (
    <div className="bg-[#f6f0e8]">
      {/* Page Header */}
      <section className="pt-14 pb-12 border-b border-[#22261c]/10 bg-[#dce8b8]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#5e8a17]">Our Workshop</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-bold text-[#22261c] text-balance">
            Hands-On Cheesecake Classes
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#59604d] max-w-2xl leading-relaxed">
            Pelajari seluruh detail kelas cheesecake kami—mulai dari materi yang dipelajari, fasilitas studio yang disediakan, hingga jadwal sesi yang siap Anda pilih.
          </p>
        </div>
      </section>

      {/* Detailed Workshop Showcase */}
      <section className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {activeWorkshops.length === 0 ? (
            <div className="rounded-3xl bg-white/80 border border-[#22261c]/10 p-12 text-center">
              <p className="font-serif text-2xl text-[#22261c]">
                Belum Ada Kelas Aktif Saat Ini
              </p>
              <p className="mt-2 text-sm text-[#59604d]">
                Silakan cek kembali nanti atau hubungi admin studio untuk jadwal private class.
              </p>
            </div>
          ) : (
            activeWorkshops.map((ws) => {
              const wsSessions = db.sessions.filter((s) => s.workshopId === ws.id);
              const totalOpenSeats = wsSessions.reduce((sum, s) => {
                const avail = getSessionAvailability(s.id);
                if (avail.status === 'Closed') return sum;
                return sum + avail.availableSeats;
              }, 0);

              return (
                <article
                  key={ws.id}
                  className="rounded-[2rem] bg-white/85 border border-[#22261c]/10 overflow-hidden shadow-xs"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    <div className="lg:col-span-5 min-h-[280px] bg-[#ede4d8]">
                      <StudioImage
                        src={ws.imageUrl}
                        alt={ws.title}
                        className="w-full h-full"
                        fallbackTitle={ws.title}
                      />
                    </div>

                    <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-xs font-medium text-[#5e8a17]">
                            <span>{ws.level}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {ws.duration}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {totalOpenSeats} total kursi terbuka
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-[#4b7011] bg-[#dce8b8] px-3 py-1 rounded-md">
                            Open for Registration
                          </span>
                        </div>

                        <h2 className="mt-3 font-serif text-3xl font-bold text-[#22261c]">
                          {ws.title}
                        </h2>
                        <p className="text-sm font-medium text-[#d94d86] mt-1">
                          {ws.subtitle}
                        </p>
                        <p className="mt-4 text-sm sm:text-base text-[#59604d] leading-relaxed">
                          {ws.description}
                        </p>

                        <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#22261c]/10">
                          <div>
                            <h3 className="text-xs font-semibold tracking-wider text-[#22261c] uppercase mb-3">
                              Materi yang Dipelajari
                            </h3>
                            <ul className="space-y-2">
                              {ws.curriculum.map((item, i) => (
                                <li
                                  key={i}
                                  className="flex items-start gap-2.5 text-sm text-[#59604d]"
                                >
                                  <span className="font-mono text-xs text-[#5e8a17] mt-0.5">
                                    0{i + 1}.
                                  </span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h3 className="text-xs font-semibold tracking-wider text-[#22261c] uppercase mb-3">
                              Fasilitas Peserta
                            </h3>
                            <ul className="space-y-2">
                              {ws.facilities.map((fac, i) => (
                                <li
                                  key={i}
                                  className="flex items-start gap-2 text-sm text-[#59604d]"
                                >
                                  <Check className="w-4 h-4 text-[#5e8a17] shrink-0 mt-0.5" />
                                  <span>{fac}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 pt-6 border-t border-[#22261c]/10 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#59604d]">Harga Tiket / Peserta</p>
                          <p className="text-2xl font-bold text-[#22261c] tabular-nums">
                            {formatIDR(ws.price)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedWorkshopFilter(ws.id);
                              document
                                .getElementById('schedule-section')
                                ?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="px-5 py-3 rounded-xl border border-[#22261c]/15 hover:bg-[#ede4d8] text-sm font-semibold text-[#22261c] transition-colors whitespace-nowrap"
                          >
                            Lihat Jadwal ({wsSessions.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => onBookSession(ws.id)}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>Daftar Kelas Ini</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Interactive Schedule Section */}
      <section
        id="schedule-section"
        className="py-16 lg:py-24 bg-[#dce8b8]/45 border-t border-[#22261c]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-sm font-semibold text-[#5e8a17]">Interactive Workshop Schedule</p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
                Pilih Sesi & Cek Kuota Real-Time
              </h2>
            </div>

            {/* Interactive Segmented Filters */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#f6f0e8] border border-[#22261c]/10">
                <button
                  type="button"
                  onClick={() => setSelectedWorkshopFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedWorkshopFilter === 'all'
                      ? 'bg-[#5e8a17] text-white'
                      : 'text-[#59604d] hover:text-[#22261c]'
                  }`}
                >
                  Semua Kelas
                </button>
                {activeWorkshops.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setSelectedWorkshopFilter(w.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      selectedWorkshopFilter === w.id
                        ? 'bg-[#5e8a17] text-white'
                        : 'text-[#59604d] hover:text-[#22261c]'
                    }`}
                  >
                    {w.title.replace(' Workshop', '')}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#f6f0e8] border border-[#22261c]/10">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    statusFilter === 'all'
                      ? 'bg-[#d94d86] text-white'
                      : 'text-[#59604d] hover:text-[#22261c]'
                  }`}
                >
                  Semua Status
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('open')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    statusFilter === 'open'
                      ? 'bg-[#d94d86] text-white'
                      : 'text-[#59604d] hover:text-[#22261c]'
                  }`}
                >
                  Kursi Tersedia
                </button>
              </div>
            </div>
          </div>

          {filteredSessions.length === 0 ? (
            <div className="mt-10 rounded-3xl bg-[#f6f0e8] border border-[#22261c]/10 p-12 text-center">
              <p className="font-serif text-xl text-[#22261c]">
                Tidak ada jadwal yang cocok dengan filter ini.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedWorkshopFilter('all');
                  setStatusFilter('all');
                }}
                className="mt-4 px-5 py-2.5 rounded-xl bg-[#5e8a17] text-white text-sm font-semibold"
              >
                Reset Filter Jadwal
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSessions.map((session) => {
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
          )}
        </div>
      </section>
    </div>
  );
};
