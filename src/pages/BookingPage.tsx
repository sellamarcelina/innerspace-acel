import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  MapPin,
  Upload,
} from 'lucide-react';
import { BookingStatusLabel, PaymentStatusLabel, SessionStatusLabel } from '../components/StatusIndicator';
import { StudioImage } from '../components/StudioImage';
import { useStudio } from '../context/StudioContext';
import { PageRoute } from '../types/workshop';
import { formatIDR, formatReadableDate } from '../utils/formatters';

interface BookingPageProps {
  initialWorkshopId?: string;
  initialSessionId?: string;
  onNavigate: (route: PageRoute) => void;
  onViewParticipantBooking: (bookingCode: string, email: string) => void;
}

export const BookingPage: React.FC<BookingPageProps> = ({
  initialWorkshopId,
  initialSessionId,
  onNavigate,
  onViewParticipantBooking,
}) => {
  const { db, getSessionAvailability, createBooking, submitPaymentProof, pushToast } =
    useStudio();

  const activeWorkshops = useMemo(
    () => db.workshops.filter((w) => w.isActive),
    [db.workshops]
  );

  const [selectedWorkshopId, setSelectedWorkshopId] = useState<string>(
    initialWorkshopId || activeWorkshops[0]?.id || ''
  );

  const availableSessionsForWorkshop = useMemo(
    () =>
      db.sessions
        .filter((s) => s.workshopId === selectedWorkshopId)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [db.sessions, selectedWorkshopId]
  );

  const [selectedSessionId, setSelectedSessionId] = useState<string>(() => {
    if (initialSessionId) return initialSessionId;
    const firstOpen = availableSessionsForWorkshop.find((s) => {
      const avail = getSessionAvailability(s.id);
      return avail.status === 'Available' || avail.status === 'Almost Full';
    });
    return firstOpen?.id || availableSessionsForWorkshop[0]?.id || '';
  });

  useEffect(() => {
    if (initialWorkshopId) {
      setSelectedWorkshopId(initialWorkshopId);
    }
  }, [initialWorkshopId]);

  useEffect(() => {
    if (initialSessionId) {
      setSelectedSessionId(initialSessionId);
      const matchedSession = db.sessions.find((s) => s.id === initialSessionId);
      if (matchedSession) {
        setSelectedWorkshopId(matchedSession.workshopId);
      }
    }
  }, [initialSessionId, db.sessions]);

  useEffect(() => {
    const existsInCurrent = availableSessionsForWorkshop.some(
      (s) => s.id === selectedSessionId
    );
    if (!existsInCurrent) {
      const firstOpen = availableSessionsForWorkshop.find((s) => {
        const avail = getSessionAvailability(s.id);
        return avail.status === 'Available' || avail.status === 'Almost Full';
      });
      setSelectedSessionId(
        firstOpen?.id || availableSessionsForWorkshop[0]?.id || ''
      );
    }
  }, [availableSessionsForWorkshop, selectedSessionId, getSessionAvailability]);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [participantCount, setParticipantCount] = useState(1);
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Created booking state (Phase 2: Payment & Confirmation)
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [proofFileName, setProofFileName] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');

  const selectedWorkshop = activeWorkshops.find((w) => w.id === selectedWorkshopId);
  const selectedSession = db.sessions.find((s) => s.id === selectedSessionId);
  const selectedAvailability = selectedSession
    ? getSessionAvailability(selectedSession.id)
    : null;

  const createdBooking = createdBookingId
    ? db.bookings.find((b) => b.id === createdBookingId)
    : null;
  const createdPayment = createdBooking
    ? db.payments.find((p) => p.bookingId === createdBooking.id)
    : null;

  const maxSeats = Math.max(1, selectedAvailability?.availableSeats ?? 1);

  useEffect(() => {
    if (selectedAvailability && participantCount > selectedAvailability.availableSeats && selectedAvailability.availableSeats > 0) {
      setParticipantCount(selectedAvailability.availableSeats);
    }
  }, [participantCount, selectedAvailability]);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 3) {
      errors.fullName = 'Nama lengkap minimal 3 karakter.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Masukkan alamat email yang valid.';
    }
    const cleanPhone = whatsapp.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 9 || cleanPhone.length > 15) {
      errors.whatsapp = 'Masukkan nomor WhatsApp aktif (9–15 digit).';
    }
    if (!selectedSession || !selectedAvailability) {
      errors.session = 'Silakan pilih sesi workshop terlebih dahulu.';
    } else if (
      selectedAvailability.status === 'Closed' ||
      selectedAvailability.status === 'Fully Booked'
    ) {
      errors.session = 'Sesi ini sudah penuh atau ditutup. Pilih jadwal lain.';
    } else if (participantCount < 1 || participantCount > selectedAvailability.availableSeats) {
      errors.participantCount = `Jumlah peserta maksimal ${selectedAvailability.availableSeats} kursi.`;
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleConfirmRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !selectedWorkshop || !selectedSession) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      const result = createBooking({
        workshopId: selectedWorkshop.id,
        sessionId: selectedSession.id,
        fullName,
        email,
        whatsapp,
        participantCount,
        notes,
      });
      setIsSubmitting(false);

      if (!result.ok) {
        setFormErrors({ session: result.error });
        pushToast('error', 'Pendaftaran Gagal', result.error);
        return;
      }

      setCreatedBookingId(result.booking.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 260);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Mohon unggah file gambar (JPG, PNG, atau WEBP).');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setUploadError('Ukuran file maksimal 2.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProofPreview(reader.result);
        setProofFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdBooking || !proofPreview) {
      setUploadError('Silakan pilih gambar bukti transfer terlebih dahulu.');
      return;
    }
    submitPaymentProof(createdBooking.id, proofPreview, proofFileName || 'bukti-transfer.jpg');
  };

  const handleCopyText = (text: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    pushToast('info', `${label} Disalin`, text);
  };

  // PHASE 2: INTEGRATED MANUAL PAYMENT & CONFIRMATION VIEW
  if (createdBooking && createdPayment) {
    const bookedWorkshop = db.workshops.find((w) => w.id === createdBooking.workshopId);
    const bookedSession = db.sessions.find((s) => s.id === createdBooking.sessionId);

    return (
      <div className="bg-[#f6f0e8] py-12 lg:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#5e8a17]">
                Step 2 of 2 · Payment & Booking Confirmation
              </p>
              <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
                Booking Terdaftar — Selesaikan Pembayaran
              </h1>
            </div>
            <div className="rounded-2xl bg-[#dce8b8] border border-[#5e8a17]/25 px-5 py-3">
              <p className="text-xs text-[#4b7011] font-medium">Booking ID Anda</p>
              <p className="font-mono text-xl font-bold text-[#22261c] tabular-nums">
                {createdBooking.bookingCode}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Payment Instructions & Upload Form */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-3xl bg-white/90 border border-[#22261c]/10 p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#22261c]/10">
                  <div className="flex items-center gap-2.5">
                    <CreditCard className="w-5 h-5 text-[#5e8a17]" />
                    <h2 className="font-serif text-xl font-bold text-[#22261c]">
                      Transfer Manual Rekening Studio
                    </h2>
                  </div>
                  <PaymentStatusLabel status={createdPayment.status} />
                </div>

                <div className="rounded-2xl bg-[#dce8b8]/45 border border-[#5e8a17]/20 p-5 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs text-[#59604d]">Bank Tujuan</span>
                    <span className="text-sm font-semibold text-[#22261c]">
                      {db.settings.bankName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs text-[#59604d]">Nomor Rekening</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-bold text-[#22261c] tabular-nums">
                        {db.settings.accountNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(db.settings.accountNumber, 'Nomor Rekening')
                        }
                        className="p-1.5 rounded-lg hover:bg-[#dce8b8] text-[#5e8a17]"
                        aria-label="Copy account number"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs text-[#59604d]">Atas Nama</span>
                    <span className="text-sm font-semibold text-[#22261c]">
                      {db.settings.accountHolder}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-[#22261c]/10 flex items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-[#22261c]">
                      Total Pembayaran
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold text-[#d94d86] tabular-nums">
                        {formatIDR(createdBooking.totalAmount)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(String(createdBooking.totalAmount), 'Total Pembayaran')
                        }
                        className="p-1.5 rounded-lg hover:bg-[#dce8b8] text-[#5e8a17]"
                        aria-label="Copy total amount"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="text-sm text-[#59604d] leading-relaxed bg-[#f6f0e8] rounded-2xl p-4 border border-[#22261c]/10">
                  <p className="font-semibold text-[#22261c] mb-1">Instruksi Pembayaran:</p>
                  <p>{db.settings.paymentInstructions}</p>
                </div>

                {createdPayment.status === 'Waiting for Verification' ? (
                  <div className="rounded-2xl bg-[#f3a2c4]/30 border border-[#d94d86]/30 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-[#b93a6e] font-semibold text-sm">
                      <Clock className="w-5 h-5" />
                      <span>Bukti Pembayaran Sedang Diverifikasi Admin</span>
                    </div>
                    <p className="text-sm text-[#22261c]/85 leading-relaxed">
                      Terima kasih! Bukti transfer Anda (<strong>{createdPayment.proofFileName}</strong>) telah diterima. Status booking akan otomatis berubah menjadi <strong>Confirmed</strong> setelah admin memverifikasi mutasi rekening.
                    </p>
                    {createdPayment.proofImageUrl && (
                      <div className="mt-3 w-48 rounded-xl overflow-hidden border border-[#22261c]/15 bg-white">
                        <img
                          src={createdPayment.proofImageUrl}
                          alt="Uploaded payment proof"
                          className="w-full h-32 object-cover"
                        />
                      </div>
                    )}
                  </div>
                ) : createdPayment.status === 'Paid' ? (
                  <div className="rounded-2xl bg-[#dce8b8] border border-[#5e8a17]/30 p-5 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#4b7011] shrink-0 mt-0.5" />
                    <div className="text-sm text-[#22261c]">
                      <p className="font-semibold">Pembayaran Sudah Terverifikasi!</p>
                      <p className="mt-1">Kursi Anda telah resmi dikonfirmasi.</p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitProof} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-[#22261c] mb-2">
                        Upload Bukti Pembayaran
                      </label>
                      <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#5e8a17]/40 bg-[#f6f0e8]/70 hover:bg-[#dce8b8]/30 transition-colors p-6 cursor-pointer text-center">
                        <Upload className="w-6 h-6 text-[#5e8a17] mb-2" />
                        <span className="text-sm font-medium text-[#22261c]">
                          {proofFileName ? proofFileName : 'Pilih foto atau screenshot bukti transfer'}
                        </span>
                        <span className="text-xs text-[#59604d] mt-1">
                          Format JPG, PNG, WEBP · Maksimal 2.5 MB
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                      </label>
                      {uploadError && (
                        <p className="mt-2 text-xs text-[#b93a6e] font-medium flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4" />
                          <span>{uploadError}</span>
                        </p>
                      )}
                    </div>

                    {proofPreview && (
                      <div className="rounded-2xl border border-[#22261c]/15 bg-[#f6f0e8] p-3 flex items-center gap-4">
                        <img
                          src={proofPreview}
                          alt="Preview bukti pembayaran"
                          className="w-20 h-20 rounded-xl object-cover border border-[#22261c]/10"
                        />
                        <div className="text-xs text-[#59604d]">
                          <p className="font-semibold text-[#22261c]">{proofFileName}</p>
                          <p className="mt-0.5">Siap dikirim untuk verifikasi manual admin.</p>
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full py-3.5 px-6 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold transition-colors"
                    >
                      Kirim Bukti Pembayaran
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right: Booking Confirmation Summary */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-3xl bg-white/90 border border-[#22261c]/10 p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#22261c]/10">
                  <h3 className="font-serif text-xl font-bold text-[#22261c]">
                    Detail Pendaftaran
                  </h3>
                  <BookingStatusLabel status={createdBooking.bookingStatus} />
                </div>

                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#59604d]">Booking ID</dt>
                    <dd className="font-mono font-bold text-[#22261c]">
                      {createdBooking.bookingCode}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#59604d]">Nama Peserta</dt>
                    <dd className="font-semibold text-[#22261c] text-right">
                      {createdBooking.fullName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#59604d]">Email</dt>
                    <dd className="text-[#22261c] text-right">{createdBooking.email}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#59604d]">Workshop</dt>
                    <dd className="font-semibold text-[#5e8a17] text-right">
                      {bookedWorkshop?.title}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#59604d]">Jadwal Sesi</dt>
                    <dd className="text-[#22261c] text-right">
                      {bookedSession?.sessionName}
                      <span className="block text-xs text-[#59604d]">
                        {bookedSession?.dayName}, {formatReadableDate(bookedSession?.date || '')} ·{' '}
                        {bookedSession?.timeRange}
                      </span>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#59604d]">Jumlah Peserta</dt>
                    <dd className="font-semibold text-[#22261c] tabular-nums">
                      {createdBooking.participantCount} Orang
                    </dd>
                  </div>
                  <div className="pt-3 border-t border-[#22261c]/10 flex justify-between gap-4">
                    <dt className="font-semibold text-[#22261c]">Status Pembayaran</dt>
                    <dd>
                      <PaymentStatusLabel status={createdPayment.status} />
                    </dd>
                  </div>
                </dl>

                <div className="pt-4 space-y-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onViewParticipantBooking(
                        createdBooking.bookingCode,
                        createdBooking.email
                      )
                    }
                    className="w-full py-3 px-4 rounded-xl bg-[#d94d86] hover:bg-[#b93a6e] text-white text-sm font-semibold transition-colors"
                  >
                    Buka Participant Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatedBookingId(null);
                      setProofPreview(null);
                      setProofFileName('');
                      setFullName('');
                      setEmail('');
                      setWhatsapp('');
                      setNotes('');
                    }}
                    className="w-full py-2.5 px-4 rounded-xl border border-[#22261c]/15 hover:bg-[#ede4d8] text-xs font-semibold text-[#22261c] transition-colors"
                  >
                    Buat Pendaftaran Lain
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // PHASE 1: REGISTRATION FORM & SESSION SELECTION
  const totalPayment = selectedWorkshop ? selectedWorkshop.price * participantCount : 0;

  return (
    <div className="bg-[#f6f0e8] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('workshop')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#59604d] hover:text-[#22261c] transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Workshop</span>
        </button>

        <div className="max-w-2xl mb-10">
          <p className="text-sm font-semibold text-[#5e8a17]">
            Step 1 of 2 · Workshop Registration
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#22261c]">
            Daftar & Pilih Jadwal Cheesecake Workshop
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#59604d]">
            Lengkapi data peserta di bawah ini untuk membuat Booking ID otomatis dan melanjutkan ke pembayaran manual.
          </p>
        </div>

        <form
          onSubmit={handleConfirmRegistration}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Form Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Workshop & Session Picker */}
            <div className="rounded-3xl bg-white/90 border border-[#22261c]/10 p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl font-bold text-[#22261c]">
                1. Pilih Kelas & Sesi Workshop
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#22261c] mb-2">
                  Kelas Workshop
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {activeWorkshops.map((w) => {
                    const active = w.id === selectedWorkshopId;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setSelectedWorkshopId(w.id)}
                        className={`text-left p-3.5 rounded-2xl border transition-colors ${
                          active
                            ? 'bg-[#dce8b8]/70 border-[#5e8a17] text-[#22261c]'
                            : 'bg-[#f6f0e8]/60 border-[#22261c]/10 text-[#59604d] hover:bg-[#ede4d8]'
                        }`}
                      >
                        <p className="font-serif font-semibold text-sm text-[#22261c]">
                          {w.title}
                        </p>
                        <p className="text-xs font-bold text-[#5e8a17] mt-1 tabular-nums">
                          {formatIDR(w.price)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#22261c] mb-2">
                  Pilihan Jadwal Sesi
                </label>
                {availableSessionsForWorkshop.length === 0 ? (
                  <div className="rounded-2xl bg-[#ede4d8] p-4 text-sm text-[#59604d]">
                    Belum ada sesi terjadwal untuk kelas ini.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {availableSessionsForWorkshop.map((s) => {
                      const avail = getSessionAvailability(s.id);
                      const disabled =
                        avail.status === 'Closed' || avail.status === 'Fully Booked';
                      const selected = s.id === selectedSessionId;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => setSelectedSessionId(s.id)}
                          className={`w-full text-left p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                            disabled
                              ? 'bg-[#ede4d8]/60 border-[#22261c]/10 opacity-60 cursor-not-allowed'
                              : selected
                                ? 'bg-[#dce8b8]/60 border-[#5e8a17]'
                                : 'bg-[#f6f0e8]/60 border-[#22261c]/10 hover:bg-[#ede4d8]/70'
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-sm text-[#22261c]">
                              {s.sessionName}
                            </p>
                            <p className="text-xs text-[#59604d] mt-1 tabular-nums">
                              {s.dayName}, {formatReadableDate(s.date)} · {s.timeRange}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-medium text-[#22261c] tabular-nums">
                              {avail.availableSeats} kursi tersisa
                            </span>
                            <SessionStatusLabel status={avail.status} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
                {formErrors.session && (
                  <p className="mt-2 text-xs text-[#b93a6e] font-medium">
                    {formErrors.session}
                  </p>
                )}
              </div>
            </div>

            {/* Participant Form Details */}
            <div className="rounded-3xl bg-white/90 border border-[#22261c]/10 p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-2xl font-bold text-[#22261c]">
                2. Data Peserta
              </h2>

              <div>
                <label
                  htmlFor="booking-fullname"
                  className="block text-xs font-semibold text-[#22261c] mb-1.5"
                >
                  Nama Lengkap *
                </label>
                <input
                  id="booking-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Nadia Kusuma"
                  className="w-full px-4 py-3 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm focus:outline-2 focus:outline-[#5e8a17]"
                />
                {formErrors.fullName && (
                  <p className="mt-1 text-xs text-[#b93a6e]">{formErrors.fullName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-email"
                    className="block text-xs font-semibold text-[#22261c] mb-1.5"
                  >
                    Email *
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm focus:outline-2 focus:outline-[#5e8a17]"
                  />
                  {formErrors.email && (
                    <p className="mt-1 text-xs text-[#b93a6e]">{formErrors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-whatsapp"
                    className="block text-xs font-semibold text-[#22261c] mb-1.5"
                  >
                    Nomor WhatsApp *
                  </label>
                  <input
                    id="booking-whatsapp"
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="081234567890"
                    className="w-full px-4 py-3 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm focus:outline-2 focus:outline-[#5e8a17]"
                  />
                  {formErrors.whatsapp && (
                    <p className="mt-1 text-xs text-[#b93a6e]">{formErrors.whatsapp}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-count"
                  className="block text-xs font-semibold text-[#22261c] mb-1.5"
                >
                  Jumlah Peserta (Maksimal {selectedAvailability?.availableSeats ?? 0} kursi tersedia)
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setParticipantCount((c) => Math.max(1, c - 1))}
                    className="w-11 h-11 rounded-xl border border-[#22261c]/15 bg-[#f6f0e8] text-lg font-semibold hover:bg-[#ede4d8]"
                  >
                    −
                  </button>
                  <input
                    id="booking-count"
                    type="number"
                    min={1}
                    max={maxSeats}
                    value={participantCount}
                    onChange={(e) =>
                      setParticipantCount(
                        Math.max(1, Math.min(maxSeats, Number(e.target.value) || 1))
                      )
                    }
                    className="w-24 text-center py-2.5 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm font-bold tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setParticipantCount((c) => Math.min(maxSeats, c + 1))
                    }
                    className="w-11 h-11 rounded-xl border border-[#22261c]/15 bg-[#f6f0e8] text-lg font-semibold hover:bg-[#ede4d8]"
                  >
                    +
                  </button>
                </div>
                {formErrors.participantCount && (
                  <p className="mt-1 text-xs text-[#b93a6e]">
                    {formErrors.participantCount}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-semibold text-[#22261c] mb-1.5"
                >
                  Catatan Tambahan (Opsional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Info alergi bahan, request ucapan ulang tahun, atau catatan lainnya..."
                  className="w-full px-4 py-3 rounded-xl bg-[#f6f0e8]/50 border border-[#22261c]/15 text-sm focus:outline-2 focus:outline-[#5e8a17]"
                />
              </div>
            </div>
          </div>

          {/* Right: Live Registration Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="rounded-3xl bg-white/95 border border-[#22261c]/10 overflow-hidden shadow-sm">
              {selectedWorkshop && (
                <div className="aspect-16/9 bg-[#ede4d8]">
                  <StudioImage
                    src={selectedWorkshop.imageUrl}
                    alt={selectedWorkshop.title}
                    className="w-full h-full"
                    fallbackTitle={selectedWorkshop.title}
                  />
                </div>
              )}

              <div className="p-6 sm:p-7 space-y-5">
                <div>
                  <p className="text-xs font-semibold text-[#5e8a17]">
                    Ringkasan Pendaftaran
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-bold text-[#22261c]">
                    {selectedWorkshop?.title || 'Pilih Workshop'}
                  </h3>
                </div>

                {selectedSession && (
                  <div className="rounded-2xl bg-[#dce8b8]/45 p-4 space-y-2 text-xs text-[#22261c]">
                    <p className="font-semibold text-sm">{selectedSession.sessionName}</p>
                    <div className="flex items-center gap-2 text-[#59604d]">
                      <Calendar className="w-3.5 h-3.5 text-[#5e8a17]" />
                      <span>
                        {selectedSession.dayName}, {formatReadableDate(selectedSession.date)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#59604d]">
                      <Clock className="w-3.5 h-3.5 text-[#5e8a17]" />
                      <span>{selectedSession.timeRange}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#59604d]">
                      <MapPin className="w-3.5 h-3.5 text-[#d94d86]" />
                      <span>{selectedSession.location}</span>
                    </div>
                  </div>
                )}

                <dl className="space-y-2.5 text-sm pt-2 border-t border-[#22261c]/10">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#59604d]">Nama Peserta</dt>
                    <dd className="font-medium text-[#22261c] text-right">
                      {fullName.trim() || '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#59604d]">Jumlah Peserta</dt>
                    <dd className="font-medium text-[#22261c] tabular-nums">
                      {participantCount} Orang
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#59604d]">Harga per Peserta</dt>
                    <dd className="font-medium text-[#22261c] tabular-nums">
                      {selectedWorkshop ? formatIDR(selectedWorkshop.price) : '—'}
                    </dd>
                  </div>
                  <div className="pt-3 border-t border-[#22261c]/10 flex justify-between gap-4 items-baseline">
                    <dt className="font-semibold text-[#22261c]">Total Pembayaran</dt>
                    <dd className="text-2xl font-bold text-[#5e8a17] tabular-nums">
                      {formatIDR(totalPayment)}
                    </dd>
                  </div>
                </dl>

                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    !selectedSession ||
                    selectedAvailability?.status === 'Closed' ||
                    selectedAvailability?.status === 'Fully Booked'
                  }
                  className="w-full py-3.5 px-6 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] disabled:bg-[#ede4d8] disabled:text-[#59604d] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <span>
                    {isSubmitting ? 'Memproses Booking...' : 'Confirm Registration'}
                  </span>
                  {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
