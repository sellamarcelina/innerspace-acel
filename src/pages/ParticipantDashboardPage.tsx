import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  History,
  MapPin,
  Search,
  Upload,
} from 'lucide-react';
import { BookingStatusLabel, PaymentStatusLabel } from '../components/StatusIndicator';
import { useStudio } from '../context/StudioContext';
import { PageRoute } from '../types/workshop';
import { formatDateTime, formatIDR, formatReadableDate } from '../utils/formatters';

interface ParticipantDashboardPageProps {
  initialBookingCode?: string;
  initialEmail?: string;
  onNavigate: (route: PageRoute) => void;
}

export const ParticipantDashboardPage: React.FC<ParticipantDashboardPageProps> = ({
  initialBookingCode = '',
  initialEmail = '',
  onNavigate,
}) => {
  const { db, submitPaymentProof, pushToast } = useStudio();

  const [bookingCodeInput, setBookingCodeInput] = useState(
    initialBookingCode || 'INS-LOTU26'
  );
  const [emailInput, setEmailInput] = useState(
    initialEmail || 'nadia.kusuma@example.com'
  );
  const [activeBookingCode, setActiveBookingCode] = useState(
    initialBookingCode || 'INS-LOTU26'
  );
  const [activeEmail, setActiveEmail] = useState(
    initialEmail || 'nadia.kusuma@example.com'
  );

  const [reuploadPreview, setReuploadPreview] = useState<string | null>(null);
  const [reuploadName, setReuploadName] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');

  const matchedBooking = useMemo(() => {
    const code = activeBookingCode.trim().toUpperCase();
    const mail = activeEmail.trim().toLowerCase();
    if (!code || !mail) return null;
    return (
      db.bookings.find(
        (b) =>
          b.bookingCode.toUpperCase() === code &&
          b.email.toLowerCase() === mail
      ) || null
    );
  }, [activeBookingCode, activeEmail, db.bookings]);

  const participantHistory = useMemo(() => {
    const mail = activeEmail.trim().toLowerCase();
    if (!mail) return [];
    return db.bookings.filter((b) => b.email.toLowerCase() === mail);
  }, [activeEmail, db.bookings]);

  const matchedWorkshop = matchedBooking
    ? db.workshops.find((w) => w.id === matchedBooking.workshopId)
    : null;
  const matchedSession = matchedBooking
    ? db.sessions.find((s) => s.id === matchedBooking.sessionId)
    : null;
  const matchedPayment = matchedBooking
    ? db.payments.find((p) => p.bookingId === matchedBooking.id)
    : null;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveBookingCode(bookingCodeInput);
    setActiveEmail(emailInput);
    setReuploadPreview(null);
    setReuploadName('');
  };

  const handleProofFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Mohon pilih file gambar (JPG, PNG, WEBP).');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setUploadError('Ukuran file maksimal 2.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReuploadPreview(reader.result);
        setReuploadName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadConfirmation = () => {
    if (!matchedBooking || !matchedWorkshop || !matchedSession || !matchedPayment) {
      return;
    }

    const htmlContent = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>INNERSPACE Booking Confirmation - ${matchedBooking.bookingCode}</title>
<style>
  body { font-family: Georgia, serif; background: #f6f0e8; color: #22261c; padding: 40px; }
  .card { max-width: 680px; margin: 0 auto; background: #ffffff; border: 1px solid #d4cfc5; border-radius: 20px; padding: 36px; }
  h1 { color: #5e8a17; margin: 0 0 6px 0; }
  .tagline { color: #d94d86; font-style: italic; margin-bottom: 24px; }
  table { width: 100%; border-collapse: collapse; margin-top: 20px; font-family: sans-serif; font-size: 14px; }
  td { padding: 10px 0; border-bottom: 1px solid #eee6db; }
  td.label { color: #59604d; width: 42%; }
  td.val { font-weight: 600; text-align: right; }
  .note { margin-top: 24px; padding: 16px; background: #dce8b8; border-radius: 12px; font-family: sans-serif; font-size: 13px; }
</style>
</head>
<body>
  <div class="card">
    <h1>INNERSPACE</h1>
    <div class="tagline">${db.settings.tagline}</div>
    <h2 style="font-family: sans-serif; font-size: 18px;">Booking Confirmation</h2>
    <table>
      <tr><td class="label">Booking ID</td><td class="val">${matchedBooking.bookingCode}</td></tr>
      <tr><td class="label">Participant Name</td><td class="val">${matchedBooking.fullName}</td></tr>
      <tr><td class="label">Email</td><td class="val">${matchedBooking.email}</td></tr>
      <tr><td class="label">Workshop</td><td class="val">${matchedWorkshop.title}</td></tr>
      <tr><td class="label">Session</td><td class="val">${matchedSession.sessionName}</td></tr>
      <tr><td class="label">Date & Time</td><td class="val">${matchedSession.dayName}, ${formatReadableDate(matchedSession.date)} (${matchedSession.timeRange})</td></tr>
      <tr><td class="label">Location</td><td class="val">${matchedSession.location}</td></tr>
      <tr><td class="label">Participants</td><td class="val">${matchedBooking.participantCount} Person(s)</td></tr>
      <tr><td class="label">Total Paid / Due</td><td class="val">${formatIDR(matchedBooking.totalAmount)}</td></tr>
      <tr><td class="label">Booking Status</td><td class="val">${matchedBooking.bookingStatus}</td></tr>
      <tr><td class="label">Payment Status</td><td class="val">${matchedPayment.status}</td></tr>
    </table>
    <div class="note">
      <strong>Studio Contact:</strong> ${db.settings.whatsapp} · ${db.settings.email}<br/>
      Harap tiba 15 menit sebelum sesi dimulai dan tunjukkan Booking ID ini kepada tim studio.
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `INNERSPACE-Confirmation-${matchedBooking.bookingCode}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    pushToast('success', 'Konfirmasi Diunduh', `File konfirmasi ${matchedBooking.bookingCode} berhasil diunduh.`);
  };

  return (
    <div className="bg-[#f6f0e8] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header & Lookup Search */}
        <div className="rounded-[2rem] bg-[#dce8b8]/55 border border-[#22261c]/10 p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#5e8a17]">Participant Portal</p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
              Cek Detail Booking & Status Pembayaran
            </h1>
            <p className="mt-2 text-sm text-[#59604d]">
              Masukkan Booking ID dan email yang Anda gunakan saat pendaftaran untuk melihat jadwal kelas, riwayat pendaftaran, dan mengunduh konfirmasi.
            </p>
          </div>

          <form
            onSubmit={handleLookup}
            className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-[#22261c] mb-1.5">
                Booking ID
              </label>
              <input
                type="text"
                value={bookingCodeInput}
                onChange={(e) => setBookingCodeInput(e.target.value)}
                placeholder="INS-XXXXXX"
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#22261c]/15 text-sm font-mono uppercase focus:outline-2 focus:outline-[#5e8a17]"
              />
            </div>
            <div className="md:col-span-5">
              <label className="block text-xs font-semibold text-[#22261c] mb-1.5">
                Email Peserta
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="nama@email.com"
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#22261c]/15 text-sm focus:outline-2 focus:outline-[#5e8a17]"
              />
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full py-3 px-5 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                <span>Cari Booking</span>
              </button>
            </div>
          </form>

          {/* Quick Demo Lookup Switcher */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#59604d]">
            <span>Contoh data cepat:</span>
            {db.bookings.slice(0, 3).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  setBookingCodeInput(b.bookingCode);
                  setEmailInput(b.email);
                  setActiveBookingCode(b.bookingCode);
                  setActiveEmail(b.email);
                }}
                className="px-2.5 py-1 rounded-lg bg-white/80 hover:bg-white border border-[#22261c]/10 font-mono text-[#22261c] transition-colors"
              >
                {b.bookingCode}
              </button>
            ))}
          </div>
        </div>

        {/* Lookup Result */}
        {!matchedBooking || !matchedWorkshop || !matchedSession || !matchedPayment ? (
          <div className="rounded-3xl bg-white/85 border border-[#22261c]/10 p-12 text-center">
            <p className="font-serif text-2xl font-semibold text-[#22261c]">
              Booking Tidak Ditemukan
            </p>
            <p className="mt-2 text-sm text-[#59604d] max-w-md mx-auto">
              Pastikan Booking ID dan email sesuai dengan yang Anda daftarkan. Belum memiliki jadwal kelas?
            </p>
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="mt-6 px-6 py-3 rounded-xl bg-[#5e8a17] text-white text-sm font-semibold"
            >
              Daftar Workshop Sekarang
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Main Booking & Payment Detail */}
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-3xl bg-white/90 border border-[#22261c]/10 p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#22261c]/10">
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#5e8a17]">
                      {matchedBooking.bookingCode}
                    </p>
                    <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#22261c]">
                      {matchedWorkshop.title}
                    </h2>
                    <p className="text-sm text-[#59604d] mt-1">
                      Terdaftar atas nama <strong className="text-[#22261c]">{matchedBooking.fullName}</strong> ·{' '}
                      {matchedBooking.participantCount} Peserta
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <BookingStatusLabel status={matchedBooking.bookingStatus} />
                    <PaymentStatusLabel status={matchedPayment.status} />
                  </div>
                </div>

                {/* Schedule & Location Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-[#f6f0e8] border border-[#22261c]/10 p-4 space-y-2 text-sm">
                    <p className="text-xs font-semibold text-[#5e8a17]">Jadwal Workshop</p>
                    <p className="font-semibold text-[#22261c]">{matchedSession.sessionName}</p>
                    <div className="flex items-center gap-2 text-[#59604d]">
                      <Calendar className="w-4 h-4 text-[#5e8a17]" />
                      <span>
                        {matchedSession.dayName}, {formatReadableDate(matchedSession.date)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#59604d]">
                      <Clock className="w-4 h-4 text-[#5e8a17]" />
                      <span>
                        {matchedSession.timeRange} ({matchedSession.duration})
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#f6f0e8] border border-[#22261c]/10 p-4 space-y-2 text-sm">
                    <p className="text-xs font-semibold text-[#d94d86]">Lokasi & Pembayaran</p>
                    <div className="flex items-start gap-2 text-[#22261c]">
                      <MapPin className="w-4 h-4 text-[#d94d86] shrink-0 mt-0.5" />
                      <span>{matchedSession.location}</span>
                    </div>
                    <div className="pt-2 border-t border-[#22261c]/10 flex justify-between items-baseline">
                      <span className="text-xs text-[#59604d]">Total Biaya</span>
                      <span className="text-lg font-bold text-[#22261c] tabular-nums">
                        {formatIDR(matchedBooking.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Payment Verification Details / Upload Action */}
                <div className="rounded-2xl border border-[#22261c]/10 p-5 bg-[#f6f0e8]/60 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-lg font-bold text-[#22261c]">
                      Status Pembayaran Manual
                    </h3>
                    <PaymentStatusLabel status={matchedPayment.status} />
                  </div>

                  {matchedPayment.status === 'Paid' && (
                    <div className="flex items-start gap-3 text-sm text-[#4b7011]">
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">
                          Pembayaran telah diverifikasi pada{' '}
                          {formatDateTime(matchedPayment.verifiedAt)}
                        </p>
                        {matchedPayment.verificationNote && (
                          <p className="text-[#59604d] mt-1">
                            Catatan Admin: {matchedPayment.verificationNote}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {matchedPayment.status === 'Waiting for Verification' && (
                    <div className="text-sm text-[#59604d] space-y-2">
                      <p className="text-[#b93a6e] font-semibold">
                        Bukti transfer Anda sedang diperiksa oleh admin studio.
                      </p>
                      <p>
                        File terkirim: <span className="font-medium text-[#22261c]">{matchedPayment.proofFileName}</span> ({formatDateTime(matchedPayment.submittedAt)})
                      </p>
                    </div>
                  )}

                  {(matchedPayment.status === 'Unpaid' || matchedPayment.status === 'Rejected') && (
                    <div className="space-y-4">
                      {matchedPayment.status === 'Rejected' && (
                        <div className="rounded-xl bg-[#f3a2c4]/35 border border-[#d94d86]/35 p-3.5 text-sm text-[#22261c]">
                          <p className="font-semibold text-[#b93a6e]">
                            Bukti pembayaran sebelumnya ditolak:
                          </p>
                          <p className="mt-1">
                            {matchedPayment.verificationNote ||
                              'Mohon unggah ulang bukti transfer yang jelas dan sesuai nominal.'}
                          </p>
                        </div>
                      )}

                      <div className="text-xs text-[#59604d] bg-white rounded-xl p-3.5 border border-[#22261c]/10">
                        Transfer ke <strong>{db.settings.bankName}</strong> ·{' '}
                        <span className="font-mono font-semibold text-[#22261c]">
                          {db.settings.accountNumber}
                        </span>{' '}
                        a.n. {db.settings.accountHolder}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#5e8a17] text-[#5e8a17] hover:bg-[#dce8b8]/40 text-xs font-semibold cursor-pointer">
                          <Upload className="w-4 h-4" />
                          <span>
                            {reuploadName ? reuploadName : 'Pilih Bukti Transfer Baru'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleProofFile}
                            className="sr-only"
                          />
                        </label>
                        {reuploadPreview && (
                          <button
                            type="button"
                            onClick={() => {
                              submitPaymentProof(
                                matchedBooking.id,
                                reuploadPreview,
                                reuploadName || 'bukti-transfer.jpg'
                              );
                              setReuploadPreview(null);
                              setReuploadName('');
                            }}
                            className="px-5 py-2.5 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-xs font-semibold"
                          >
                            Kirim Bukti Pembayaran
                          </button>
                        )}
                      </div>
                      {uploadError && (
                        <p className="text-xs text-[#b93a6e] flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4" />
                          <span>{uploadError}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleDownloadConfirmation}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Booking Confirmation</span>
                  </button>
                  <p className="text-xs text-[#59604d]">
                    Dibuat pada {formatDateTime(matchedBooking.createdAt)}
                  </p>
                </div>
              </div>

              {/* Registration History */}
              <div className="rounded-3xl bg-white/90 border border-[#22261c]/10 p-6 sm:p-8">
                <div className="flex items-center gap-2.5 mb-5">
                  <History className="w-5 h-5 text-[#5e8a17]" />
                  <h3 className="font-serif text-xl font-bold text-[#22261c]">
                    Riwayat Pendaftaran ({matchedBooking.email})
                  </h3>
                </div>

                <div className="space-y-3">
                  {participantHistory.map((item) => {
                    const w = db.workshops.find((ws) => ws.id === item.workshopId);
                    const s = db.sessions.find((ses) => ses.id === item.sessionId);
                    const isCurrent = item.id === matchedBooking.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setBookingCodeInput(item.bookingCode);
                          setActiveBookingCode(item.bookingCode);
                        }}
                        className={`w-full text-left p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition-colors ${
                          isCurrent
                            ? 'bg-[#dce8b8]/55 border-[#5e8a17]'
                            : 'bg-[#f6f0e8]/50 border-[#22261c]/10 hover:bg-[#ede4d8]'
                        }`}
                      >
                        <div>
                          <p className="font-mono text-xs font-bold text-[#5e8a17]">
                            {item.bookingCode}
                          </p>
                          <p className="font-semibold text-sm text-[#22261c] mt-0.5">
                            {w?.title} · {s?.sessionName}
                          </p>
                          <p className="text-xs text-[#59604d] mt-0.5">
                            {formatReadableDate(s?.date || '')} · {item.participantCount} Orang
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold text-[#22261c] tabular-nums">
                            {formatIDR(item.totalAmount)}
                          </span>
                          <BookingStatusLabel status={item.bookingStatus} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Sidebar: Workshop Preparation Checklist */}
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-3xl bg-[#dce8b8]/65 border border-[#22261c]/10 p-6 space-y-4">
                <h3 className="font-serif text-xl font-bold text-[#22261c]">
                  Persiapan Sebelum Kelas
                </h3>
                <p className="text-xs text-[#59604d]">
                  Hal-hal ringan yang perlu diperhatikan sebelum menghadiri sesi Anda:
                </p>
                <ul className="space-y-3 text-sm text-[#22261c]">
                  {db.settings.preparationNotes.map((note, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#5e8a17] mt-0.5">
                        0{idx + 1}.
                      </span>
                      <span className="leading-relaxed">{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl bg-white/85 border border-[#22261c]/10 p-6 space-y-3 text-sm">
                <h3 className="font-serif text-lg font-bold text-[#22261c]">
                  Butuh Bantuan atau Reschedule?
                </h3>
                <p className="text-xs text-[#59604d] leading-relaxed">
                  Hubungi admin studio dengan menyertakan Booking ID{' '}
                  <strong className="font-mono text-[#22261c]">
                    {matchedBooking.bookingCode}
                  </strong>
                  .
                </p>
                <p className="text-xs text-[#22261c] font-medium">
                  WhatsApp: {db.settings.whatsapp}
                </p>
                <p className="text-xs text-[#22261c] font-medium">
                  Email: {db.settings.email}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
