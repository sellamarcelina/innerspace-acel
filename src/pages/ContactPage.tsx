import React, { useState } from 'react';
import { ChevronDown, Clock, Instagram, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

export const ContactPage: React.FC = () => {
  const { db, pushToast } = useStudio();
  const { settings } = db;

  const [openFaqId, setOpenFaqId] = useState<string | null>(db.faqs[0]?.id ?? null);
  const [faqQuery, setFaqQuery] = useState('');
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    topic: 'General Workshop Inquiry',
    message: '',
  });
  const [formSent, setFormSent] = useState(false);

  const filteredFaqs = db.faqs.filter((f) => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      f.question.toLowerCase().includes(q) ||
      f.answer.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q)
    );
  });

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.includes('@') || !contactForm.message.trim()) {
      pushToast('error', 'Lengkapi Form Pesan', 'Mohon isi nama, email valid, dan pesan Anda.');
      return;
    }
    setFormSent(true);
    pushToast(
      'success',
      'Pesan Diterima',
      'Terima kasih! Tim INNERSPACE akan menghubungi Anda melalui email atau WhatsApp.'
    );
    setContactForm({
      name: '',
      email: '',
      topic: 'General Workshop Inquiry',
      message: '',
    });
  };

  return (
    <div className="bg-[#f6f0e8]">
      {/* Contact Header & Details */}
      <section className="pt-14 pb-16 border-b border-[#22261c]/10 bg-[#dce8b8]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-sm font-semibold text-[#5e8a17]">Contact INNERSPACE</p>
                <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-bold text-[#22261c]">
                  Say Hello to Our Studio
                </h1>
                <p className="mt-4 text-sm sm:text-base text-[#59604d] leading-relaxed">
                  Ada pertanyaan tentang jadwal, kelas private untuk ulang tahun atau team outing, atau butuh bantuan pendaftaran? Hubungi kami kapan saja.
                </p>
              </div>

              <div className="rounded-3xl bg-[#f6f0e8] border border-[#22261c]/10 p-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#5e8a17] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#22261c]">WhatsApp Studio</p>
                    <p className="text-[#59604d]">{settings.whatsapp}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Instagram className="w-5 h-5 text-[#d94d86] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#22261c]">Instagram</p>
                    <p className="text-[#59604d]">{settings.instagram}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#5e8a17] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#22261c]">Email</p>
                    <p className="text-[#59604d]">{settings.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#d94d86] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#22261c]">Lokasi Workshop</p>
                    <p className="text-[#59604d]">{settings.studioAddress}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#5e8a17] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#22261c]">Jam Operasional</p>
                    <p className="text-[#59604d]">{settings.studioHours}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Inquiry Form */}
            <div className="lg:col-span-7">
              <div className="rounded-[2rem] bg-[#f6f0e8] border border-[#22261c]/10 p-7 sm:p-10 shadow-xs">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#22261c]">
                  Kirim Pesan atau Pertanyaan Private Event
                </h2>
                <p className="mt-2 text-sm text-[#59604d]">
                  Kami membalas setiap pesan dalam 1×24 jam kerja studio.
                </p>

                {formSent && (
                  <div className="mt-5 rounded-2xl bg-[#dce8b8] border border-[#5e8a17]/30 p-4 text-sm text-[#22261c]">
                    Pesan Anda telah terkirim! Terima kasih telah menghubungi INNERSPACE.
                  </div>
                )}

                <form onSubmit={handleInquirySubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#22261c] mb-1.5">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) =>
                          setContactForm((p) => ({ ...p, name: e.target.value }))
                        }
                        placeholder="Nama Anda"
                        className="w-full px-4 py-3 rounded-xl bg-white border border-[#22261c]/15 text-sm focus:outline-2 focus:outline-[#5e8a17]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#22261c] mb-1.5">
                        Email
                      </label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) =>
                          setContactForm((p) => ({ ...p, email: e.target.value }))
                        }
                        placeholder="email@anda.com"
                        className="w-full px-4 py-3 rounded-xl bg-white border border-[#22261c]/15 text-sm focus:outline-2 focus:outline-[#5e8a17]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#22261c] mb-1.5">
                      Topik Pertanyaan
                    </label>
                    <select
                      value={contactForm.topic}
                      onChange={(e) =>
                        setContactForm((p) => ({ ...p, topic: e.target.value }))
                      }
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#22261c]/15 text-sm focus:outline-2 focus:outline-[#5e8a17]"
                    >
                      <option>General Workshop Inquiry</option>
                      <option>Private / Corporate Group Class</option>
                      <option>Reschedule & Booking Support</option>
                      <option>Collaboration & Media</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#22261c] mb-1.5">
                      Pesan Anda
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm((p) => ({ ...p, message: e.target.value }))
                      }
                      placeholder="Ceritakan kebutuhan atau pertanyaan Anda..."
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#22261c]/15 text-sm focus:outline-2 focus:outline-[#5e8a17]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    <span>Kirim Pesan</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete FAQ Section */}
      <section id="faq-section" className="py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#d94d86]">FAQ</p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
                Semua Tentang Workshop & Pembayaran
              </h2>
            </div>
            <input
              type="search"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Cari pertanyaan..."
              className="w-full sm:w-64 px-4 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm focus:outline-2 focus:outline-[#5e8a17]"
            />
          </div>

          <div className="mt-8 space-y-3">
            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl bg-white/80 border border-[#22261c]/10 p-8 text-center text-sm text-[#59604d]">
                Tidak ada FAQ yang cocok dengan kata kunci “{faqQuery}”.
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-2xl bg-white/85 border border-[#22261c]/10 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#dce8b8]/25 transition-colors"
                      aria-expanded={isOpen}
                    >
                      <div>
                        <span className="text-xs font-medium text-[#5e8a17]">
                          {faq.category}
                        </span>
                        <p className="font-semibold text-sm sm:text-base text-[#22261c] mt-0.5">
                          {faq.question}
                        </p>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-[#5e8a17] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-2 text-sm text-[#59604d] leading-relaxed border-t border-[#22261c]/10">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
