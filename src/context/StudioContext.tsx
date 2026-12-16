import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_STUDIO_DATABASE } from '../data/seedData';
import {
  Booking,
  BookingStatus,
  FaqItem,
  GalleryItem,
  Payment,
  SessionStatus,
  StudioDatabase,
  StudioSettings,
  Testimonial,
  Workshop,
  WorkshopSession,
} from '../types/workshop';
import { generateBookingCode, getDayNameFromDate } from '../utils/formatters';

const STORAGE_KEY = 'innerspace_studio_db_v1';

export interface SessionAvailability {
  confirmedSeats: number;
  pendingSeats: number;
  availableSeats: number;
  status: SessionStatus;
}

export interface CreateBookingInput {
  workshopId: string;
  sessionId: string;
  fullName: string;
  email: string;
  whatsapp: string;
  participantCount: number;
  notes: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface StudioContextValue {
  db: StudioDatabase;
  isLoading: boolean;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], title: string, message?: string) => void;
  dismissToast: (id: string) => void;
  getSessionAvailability: (sessionId: string) => SessionAvailability;
  createBooking: (input: CreateBookingInput) => { ok: true; booking: Booking; payment: Payment } | { ok: false; error: string };
  submitPaymentProof: (bookingId: string, proofImageUrl: string, proofFileName: string) => void;
  verifyPayment: (paymentId: string, approved: boolean, note: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  saveWorkshop: (workshop: Omit<Workshop, 'id' | 'createdAt'> & { id?: string }) => void;
  deleteWorkshop: (workshopId: string) => void;
  saveSession: (session: Omit<WorkshopSession, 'id' | 'dayName'> & { id?: string }) => void;
  deleteSession: (sessionId: string) => void;
  saveGalleryItem: (item: Omit<GalleryItem, 'id' | 'createdAt'> & { id?: string }) => void;
  deleteGalleryItem: (itemId: string) => void;
  saveTestimonial: (item: Omit<Testimonial, 'id' | 'createdAt'> & { id?: string }) => void;
  deleteTestimonial: (itemId: string) => void;
  saveFaq: (item: Omit<FaqItem, 'id'> & { id?: string }) => void;
  deleteFaq: (itemId: string) => void;
  updateSettings: (settings: StudioSettings) => void;
  resetDemoData: () => void;
}

const StudioContext = createContext<StudioContextValue | undefined>(undefined);

function loadInitialDb(): StudioDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STUDIO_DATABASE;
    const parsed = JSON.parse(raw) as Partial<StudioDatabase>;
    return {
      workshops: parsed.workshops ?? INITIAL_STUDIO_DATABASE.workshops,
      sessions: parsed.sessions ?? INITIAL_STUDIO_DATABASE.sessions,
      participants: parsed.participants ?? INITIAL_STUDIO_DATABASE.participants,
      bookings: parsed.bookings ?? INITIAL_STUDIO_DATABASE.bookings,
      payments: parsed.payments ?? INITIAL_STUDIO_DATABASE.payments,
      gallery: parsed.gallery ?? INITIAL_STUDIO_DATABASE.gallery,
      testimonials: parsed.testimonials ?? INITIAL_STUDIO_DATABASE.testimonials,
      faqs: parsed.faqs ?? INITIAL_STUDIO_DATABASE.faqs,
      settings: parsed.settings ?? INITIAL_STUDIO_DATABASE.settings,
    };
  } catch {
    return INITIAL_STUDIO_DATABASE;
  }
}

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<StudioDatabase>(() => loadInitialDb());
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 180);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Handle storage quota silently while keeping in-memory state responsive
    }
  }, [db]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (type: ToastMessage['type'], title: string, message?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const getSessionAvailability = useCallback(
    (sessionId: string): SessionAvailability => {
      const session = db.sessions.find((s) => s.id === sessionId);
      if (!session) {
        return { confirmedSeats: 0, pendingSeats: 0, availableSeats: 0, status: 'Closed' };
      }
      const workshop = db.workshops.find((w) => w.id === session.workshopId);

      const sessionBookings = db.bookings.filter(
        (b) => b.sessionId === sessionId && b.bookingStatus !== 'Cancelled'
      );

      const confirmedSeats = sessionBookings
        .filter((b) => b.bookingStatus === 'Confirmed')
        .reduce((sum, b) => sum + b.participantCount, 0);

      const pendingSeats = sessionBookings
        .filter((b) => b.bookingStatus === 'Pending')
        .reduce((sum, b) => sum + b.participantCount, 0);

      const availableSeats = Math.max(0, session.quota - confirmedSeats);

      let status: SessionStatus = 'Available';
      if (session.isClosed || !workshop?.isActive) {
        status = 'Closed';
      } else if (availableSeats === 0) {
        status = 'Fully Booked';
      } else if (availableSeats <= Math.max(2, Math.floor(session.quota * 0.25))) {
        status = 'Almost Full';
      }

      return {
        confirmedSeats,
        pendingSeats,
        availableSeats,
        status,
      };
    },
    [db.bookings, db.sessions, db.workshops]
  );

  const createBooking = useCallback(
    (input: CreateBookingInput): { ok: true; booking: Booking; payment: Payment } | { ok: false; error: string } => {
      const workshop = db.workshops.find((w) => w.id === input.workshopId);
      const session = db.sessions.find((s) => s.id === input.sessionId);

      if (!workshop || !workshop.isActive) {
        return { ok: false, error: 'Workshop sedang tidak aktif atau tidak ditemukan.' };
      }
      if (!session || session.isClosed) {
        return { ok: false, error: 'Sesi workshop sudah ditutup.' };
      }

      const availability = getSessionAvailability(session.id);
      if (availability.status === 'Closed' || availability.status === 'Fully Booked') {
        return { ok: false, error: 'Kuota sesi ini sudah penuh atau ditutup.' };
      }
      if (input.participantCount < 1 || input.participantCount > availability.availableSeats) {
        return {
          ok: false,
          error: `Jumlah peserta melebihi sisa kuota tersedia (${availability.availableSeats} kursi).`,
        };
      }

      const now = new Date().toISOString();
      const normalizedEmail = input.email.trim().toLowerCase();
      let participantId =
        db.participants.find((p) => p.email.toLowerCase() === normalizedEmail)?.id ?? '';

      const nextParticipants = [...db.participants];
      if (!participantId) {
        participantId = `part-${Date.now()}`;
        nextParticipants.push({
          id: participantId,
          fullName: input.fullName.trim(),
          email: normalizedEmail,
          whatsapp: input.whatsapp.trim(),
          createdAt: now,
        });
      }

      let code = generateBookingCode();
      while (db.bookings.some((b) => b.bookingCode === code)) {
        code = generateBookingCode();
      }

      const bookingId = `bk-${Date.now()}`;
      const totalAmount = workshop.price * input.participantCount;

      const newBooking: Booking = {
        id: bookingId,
        bookingCode: code,
        workshopId: workshop.id,
        sessionId: session.id,
        participantId,
        fullName: input.fullName.trim(),
        email: normalizedEmail,
        whatsapp: input.whatsapp.trim(),
        participantCount: input.participantCount,
        pricePerPerson: workshop.price,
        totalAmount,
        notes: input.notes.trim(),
        bookingStatus: 'Pending',
        createdAt: now,
      };

      const newPayment: Payment = {
        id: `pay-${Date.now()}`,
        bookingId,
        bookingCode: code,
        amount: totalAmount,
        status: 'Unpaid',
        proofImageUrl: null,
        proofFileName: null,
        submittedAt: null,
        verifiedAt: null,
        verificationNote: '',
      };

      setDb((prev) => ({
        ...prev,
        participants: nextParticipants,
        bookings: [newBooking, ...prev.bookings],
        payments: [newPayment, ...prev.payments],
      }));

      pushToast('success', 'Pendaftaran Berhasil Dibuat', `Booking ID: ${code}`);
      return { ok: true, booking: newBooking, payment: newPayment };
    },
    [db.bookings, db.participants, db.sessions, db.workshops, getSessionAvailability, pushToast]
  );

  const submitPaymentProof = useCallback(
    (bookingId: string, proofImageUrl: string, proofFileName: string) => {
      const now = new Date().toISOString();
      setDb((prev) => ({
        ...prev,
        payments: prev.payments.map((p) =>
          p.bookingId === bookingId
            ? {
                ...p,
                proofImageUrl,
                proofFileName,
                submittedAt: now,
                status: 'Waiting for Verification',
              }
            : p
        ),
      }));
      pushToast(
        'success',
        'Bukti Pembayaran Terkirim',
        'Admin kami akan memverifikasi transfer Anda secara manual.'
      );
    },
    [pushToast]
  );

  const verifyPayment = useCallback(
    (paymentId: string, approved: boolean, note: string) => {
      const now = new Date().toISOString();
      setDb((prev) => {
        const target = prev.payments.find((p) => p.id === paymentId);
        if (!target) return prev;

        const nextStatus = approved ? 'Paid' : 'Rejected';
        const nextBookingStatus: BookingStatus = approved ? 'Confirmed' : 'Pending';

        return {
          ...prev,
          payments: prev.payments.map((p) =>
            p.id === paymentId
              ? {
                  ...p,
                  status: nextStatus,
                  verifiedAt: now,
                  verificationNote:
                    note.trim() ||
                    (approved
                      ? 'Pembayaran terverifikasi oleh Admin INNERSPACE.'
                      : 'Bukti transfer ditolak, silakan unggah ulang bukti yang valid.'),
                }
              : p
          ),
          bookings: prev.bookings.map((b) =>
            b.id === target.bookingId
              ? {
                  ...b,
                  bookingStatus: nextBookingStatus,
                }
              : b
          ),
        };
      });

      pushToast(
        approved ? 'success' : 'info',
        approved ? 'Pembayaran Terverifikasi' : 'Pembayaran Ditolak',
        approved
          ? 'Status booking peserta diperbarui menjadi Confirmed dan kuota sesi diperbarui.'
          : 'Peserta dapat mengunggah ulang bukti pembayaran melalui Participant Dashboard.'
      );
    },
    [pushToast]
  );

  const updateBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus) => {
      setDb((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, bookingStatus: status } : b
        ),
      }));
      pushToast('success', 'Status Booking Diperbarui', `Booking diubah menjadi ${status}.`);
    },
    [pushToast]
  );

  const saveWorkshop = useCallback(
    (workshop: Omit<Workshop, 'id' | 'createdAt'> & { id?: string }) => {
      setDb((prev) => {
        if (workshop.id) {
          return {
            ...prev,
            workshops: prev.workshops.map((w) =>
              w.id === workshop.id ? { ...w, ...workshop } : w
            ),
          };
        }
        const newWorkshop: Workshop = {
          ...workshop,
          id: `ws-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          workshops: [newWorkshop, ...prev.workshops],
        };
      });
      pushToast('success', 'Data Workshop Disimpan', workshop.title);
    },
    [pushToast]
  );

  const deleteWorkshop = useCallback(
    (workshopId: string) => {
      setDb((prev) => ({
        ...prev,
        workshops: prev.workshops.filter((w) => w.id !== workshopId),
        sessions: prev.sessions.filter((s) => s.workshopId !== workshopId),
      }));
      pushToast('info', 'Workshop Dihapus', 'Kelas dan jadwal terkait telah dihapus.');
    },
    [pushToast]
  );

  const saveSession = useCallback(
    (session: Omit<WorkshopSession, 'id' | 'dayName'> & { id?: string }) => {
      const dayName = getDayNameFromDate(session.date) || 'Saturday';
      setDb((prev) => {
        if (session.id) {
          return {
            ...prev,
            sessions: prev.sessions.map((s) =>
              s.id === session.id ? { ...s, ...session, dayName } : s
            ),
          };
        }
        const newSession: WorkshopSession = {
          ...session,
          id: `ses-${Date.now()}`,
          dayName,
        };
        return {
          ...prev,
          sessions: [...prev.sessions, newSession],
        };
      });
      pushToast('success', 'Jadwal Sesi Disimpan', session.sessionName);
    },
    [pushToast]
  );

  const deleteSession = useCallback(
    (sessionId: string) => {
      setDb((prev) => ({
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== sessionId),
      }));
      pushToast('info', 'Jadwal Sesi Dihapus');
    },
    [pushToast]
  );

  const saveGalleryItem = useCallback(
    (item: Omit<GalleryItem, 'id' | 'createdAt'> & { id?: string }) => {
      setDb((prev) => {
        if (item.id) {
          return {
            ...prev,
            gallery: prev.gallery.map((g) => (g.id === item.id ? { ...g, ...item } : g)),
          };
        }
        const newItem: GalleryItem = {
          ...item,
          id: `gal-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        return { ...prev, gallery: [newItem, ...prev.gallery] };
      });
      pushToast('success', 'Galeri Diperbarui', item.title);
    },
    [pushToast]
  );

  const deleteGalleryItem = useCallback(
    (itemId: string) => {
      setDb((prev) => ({
        ...prev,
        gallery: prev.gallery.filter((g) => g.id !== itemId),
      }));
      pushToast('info', 'Foto Galeri Dihapus');
    },
    [pushToast]
  );

  const saveTestimonial = useCallback(
    (item: Omit<Testimonial, 'id' | 'createdAt'> & { id?: string }) => {
      setDb((prev) => {
        if (item.id) {
          return {
            ...prev,
            testimonials: prev.testimonials.map((t) =>
              t.id === item.id ? { ...t, ...item } : t
            ),
          };
        }
        const newItem: Testimonial = {
          ...item,
          id: `test-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        return { ...prev, testimonials: [newItem, ...prev.testimonials] };
      });
      pushToast('success', 'Testimonial Disimpan', item.name);
    },
    [pushToast]
  );

  const deleteTestimonial = useCallback(
    (itemId: string) => {
      setDb((prev) => ({
        ...prev,
        testimonials: prev.testimonials.filter((t) => t.id !== itemId),
      }));
      pushToast('info', 'Testimonial Dihapus');
    },
    [pushToast]
  );

  const saveFaq = useCallback(
    (item: Omit<FaqItem, 'id'> & { id?: string }) => {
      setDb((prev) => {
        if (item.id) {
          return {
            ...prev,
            faqs: prev.faqs.map((f) => (f.id === item.id ? { ...f, ...item } : f)),
          };
        }
        const newFaq: FaqItem = {
          ...item,
          id: `faq-${Date.now()}`,
        };
        return { ...prev, faqs: [...prev.faqs, newFaq] };
      });
      pushToast('success', 'FAQ Disimpan');
    },
    [pushToast]
  );

  const deleteFaq = useCallback(
    (itemId: string) => {
      setDb((prev) => ({
        ...prev,
        faqs: prev.faqs.filter((f) => f.id !== itemId),
      }));
      pushToast('info', 'FAQ Dihapus');
    },
    [pushToast]
  );

  const updateSettings = useCallback(
    (settings: StudioSettings) => {
      setDb((prev) => ({ ...prev, settings }));
      pushToast('success', 'Pengaturan Studio Disimpan');
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    setDb(INITIAL_STUDIO_DATABASE);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STUDIO_DATABASE));
    pushToast('info', 'Data Studio Direset', 'Data awal INNERSPACE telah dipulihkan.');
  }, [pushToast]);

  const value = useMemo<StudioContextValue>(
    () => ({
      db,
      isLoading,
      toasts,
      pushToast,
      dismissToast,
      getSessionAvailability,
      createBooking,
      submitPaymentProof,
      verifyPayment,
      updateBookingStatus,
      saveWorkshop,
      deleteWorkshop,
      saveSession,
      deleteSession,
      saveGalleryItem,
      deleteGalleryItem,
      saveTestimonial,
      deleteTestimonial,
      saveFaq,
      deleteFaq,
      updateSettings,
      resetDemoData,
    }),
    [
      db,
      isLoading,
      toasts,
      pushToast,
      dismissToast,
      getSessionAvailability,
      createBooking,
      submitPaymentProof,
      verifyPayment,
      updateBookingStatus,
      saveWorkshop,
      deleteWorkshop,
      saveSession,
      deleteSession,
      saveGalleryItem,
      deleteGalleryItem,
      saveTestimonial,
      deleteTestimonial,
      saveFaq,
      deleteFaq,
      updateSettings,
      resetDemoData,
    ]
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
};

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio must be used within a StudioProvider');
  }
  return ctx;
}
