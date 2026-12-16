import React, { useMemo, useState } from 'react';
import { Check, Download, Eye, Search, X } from 'lucide-react';
import { BookingStatusLabel, PaymentStatusLabel } from '../../components/StatusIndicator';
import { useStudio } from '../../context/StudioContext';
import { Booking, BookingStatus, Payment, PaymentStatus } from '../../types/workshop';
import {
  downloadCsv,
  formatDateTime,
  formatIDR,
  formatReadableDate,
} from '../../utils/formatters';

export const AdminParticipantManagement: React.FC = () => {
  const { db, pushToast } = useStudio();
  const [query, setQuery] = useState('');
  const [sessionFilter, setSessionFilter] = useState('all');
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.bookings.filter((b) => {
      if (sessionFilter !== 'all' && b.sessionId !== sessionFilter) return false;
      if (!q) return true;
      return (
        b.fullName.toLowerCase().includes(q) ||
        b.bookingCode.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q)
      );
    });
  }, [db.bookings, query, sessionFilter]);

  const handleDownloadCsv = () => {
    const headers = [
      'Booking ID',
      'Nama Lengkap',
      'Email',
      'WhatsApp',
      'Workshop',
      'Sesi',
      'Tanggal',
      'Jumlah Peserta',
      'Total Pembayaran',
      'Status Booking',
    ];
    const rows = filteredBookings.map((b) => {
      const ws = db.workshops.find((w) => w.id === b.workshopId);
      const ses = db.sessions.find((s) => s.id === b.sessionId);
      return [
        b.bookingCode,
        b.fullName,
        b.email,
        b.whatsapp,
        ws?.title || '',
        ses?.sessionName || '',
        ses?.date || '',
        b.participantCount,
        b.totalAmount,
        b.bookingStatus,
      ];
    });
    downloadCsv('innerspace-participants.csv', headers, rows);
    pushToast('success', 'Daftar Peserta Diunduh', `${rows.length} baris diekspor ke CSV.`);
  };

  const historyForEmail = selectedEmail
    ? db.bookings.filter((b) => b.email.toLowerCase() === selectedEmail.toLowerCase())
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22261c]">
            Participant Management
          </h2>
          <p className="text-sm text-[#59604d]">
            Cari peserta berdasarkan nama atau Booking ID, filter per sesi, dan unduh daftar peserta.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-xs font-semibold whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download CSV Peserta</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#59604d] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama peserta, email, atau Booking ID..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm focus:outline-2 focus:outline-[#5e8a17]"
          />
        </div>
        <select
          value={sessionFilter}
          onChange={(e) => setSessionFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm min-w-[220px]"
        >
          <option value="all">Semua Sesi Workshop</option>
          {db.sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.sessionName} ({formatReadableDate(s.date)})
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl bg-white border border-[#22261c]/10 overflow-x-auto">
        {filteredBookings.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#59604d]">
            Tidak ada peserta yang sesuai dengan filter pencarian.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#22261c]/10 text-xs font-semibold text-[#59604d] bg-[#f6f0e8]/60">
                <th className="py-3 px-4">Booking ID</th>
                <th className="py-3 px-4">Peserta</th>
                <th className="py-3 px-4">Sesi Workshop</th>
                <th className="py-3 px-4 text-right">Kursi</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Riwayat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#22261c]/10 text-sm">
              {filteredBookings.map((b) => {
                const ws = db.workshops.find((w) => w.id === b.workshopId);
                const ses = db.sessions.find((s) => s.id === b.sessionId);
                return (
                  <tr key={b.id} className="hover:bg-[#f6f0e8]/40">
                    <td className="py-3 px-4 font-mono text-xs font-bold text-[#5e8a17]">
                      {b.bookingCode}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#22261c]">{b.fullName}</p>
                      <p className="text-xs text-[#59604d]">
                        {b.email} · {b.whatsapp}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-[#22261c] font-medium">{ses?.sessionName}</p>
                      <p className="text-xs text-[#59604d]">{ws?.title}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums">
                      {b.participantCount}
                    </td>
                    <td className="py-3 px-4">
                      <BookingStatusLabel status={b.bookingStatus} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedEmail(b.email)}
                        className="px-3 py-1.5 rounded-lg border border-[#22261c]/15 text-xs font-semibold hover:bg-[#dce8b8]/40"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* History Modal */}
      {selectedEmail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22261c]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-3xl bg-[#f6f0e8] border border-[#22261c]/15 p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#22261c]/10">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#22261c]">
                  Riwayat Booking Peserta
                </h3>
                <p className="text-xs text-[#59604d]">{selectedEmail}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEmail(null)}
                className="p-1.5 rounded-lg hover:bg-[#ede4d8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 max-h-80 overflow-y-auto">
              {historyForEmail.map((b) => {
                const ws = db.workshops.find((w) => w.id === b.workshopId);
                const ses = db.sessions.find((s) => s.id === b.sessionId);
                return (
                  <div
                    key={b.id}
                    className="p-4 rounded-2xl bg-white border border-[#22261c]/10 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-mono text-xs font-bold text-[#5e8a17]">
                        {b.bookingCode}
                      </p>
                      <p className="font-semibold text-sm text-[#22261c]">{ws?.title}</p>
                      <p className="text-xs text-[#59604d]">
                        {ses?.sessionName} · {b.participantCount} orang ·{' '}
                        {formatIDR(b.totalAmount)}
                      </p>
                      {b.notes && (
                        <p className="text-xs text-[#59604d] italic mt-1">“{b.notes}”</p>
                      )}
                    </div>
                    <BookingStatusLabel status={b.bookingStatus} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminBookingManagement: React.FC = () => {
  const { db, updateBookingStatus } = useStudio();
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);

  const filtered = db.bookings.filter((b) =>
    statusFilter === 'all' ? true : b.bookingStatus === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22261c]">
            Booking Management
          </h2>
          <p className="text-sm text-[#59604d]">
            Pantau seluruh pendaftaran masuk, catatan peserta, dan perbarui status pendaftaran.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#22261c]/10">
          {(['all', 'Pending', 'Confirmed', 'Cancelled'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-[#5e8a17] text-white'
                  : 'text-[#59604d] hover:text-[#22261c]'
              }`}
            >
              {st === 'all' ? 'Semua' : st}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#22261c]/10 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#22261c]/10 text-xs font-semibold text-[#59604d] bg-[#f6f0e8]/60">
              <th className="py-3 px-4">Booking ID</th>
              <th className="py-3 px-4">Peserta</th>
              <th className="py-3 px-4">Kelas & Jadwal</th>
              <th className="py-3 px-4 text-right">Total</th>
              <th className="py-3 px-4">Pembayaran</th>
              <th className="py-3 px-4">Status Booking</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#22261c]/10 text-sm">
            {filtered.map((b) => {
              const ws = db.workshops.find((w) => w.id === b.workshopId);
              const ses = db.sessions.find((s) => s.id === b.sessionId);
              const pay = db.payments.find((p) => p.bookingId === b.id);
              return (
                <tr key={b.id} className="hover:bg-[#f6f0e8]/40">
                  <td className="py-3 px-4 font-mono text-xs font-bold text-[#5e8a17]">
                    {b.bookingCode}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#22261c]">{b.fullName}</p>
                    <p className="text-xs text-[#59604d] tabular-nums">
                      {b.participantCount} orang
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-[#22261c] font-medium">{ws?.title}</p>
                    <p className="text-xs text-[#59604d]">
                      {ses?.sessionName} · {formatReadableDate(ses?.date || '')}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">
                    {formatIDR(b.totalAmount)}
                  </td>
                  <td className="py-3 px-4">
                    {pay && <PaymentStatusLabel status={pay.status} />}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={b.bookingStatus}
                      onChange={(e) =>
                        updateBookingStatus(b.id, e.target.value as BookingStatus)
                      }
                      aria-label={`Change booking status for ${b.bookingCode}`}
                      className="px-2.5 py-1.5 rounded-lg bg-[#f6f0e8] border border-[#22261c]/15 text-xs font-semibold"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setDetailBooking(b)}
                      className="p-1.5 rounded-lg border border-[#22261c]/15 hover:bg-[#ede4d8]"
                      aria-label="Inspect booking details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {detailBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22261c]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#f6f0e8] border border-[#22261c]/15 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#22261c]">
                Detail Booking {detailBooking.bookingCode}
              </h3>
              <button
                type="button"
                onClick={() => setDetailBooking(null)}
                className="p-1.5 rounded-lg hover:bg-[#ede4d8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#59604d]">Nama</dt>
                <dd className="font-semibold">{detailBooking.fullName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#59604d]">Email</dt>
                <dd>{detailBooking.email}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#59604d]">WhatsApp</dt>
                <dd>{detailBooking.whatsapp}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#59604d]">Peserta</dt>
                <dd className="tabular-nums">{detailBooking.participantCount} orang</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#59604d]">Total</dt>
                <dd className="font-bold tabular-nums">
                  {formatIDR(detailBooking.totalAmount)}
                </dd>
              </div>
              <div className="pt-2 border-t border-[#22261c]/10">
                <dt className="text-xs text-[#59604d] mb-1">Catatan Peserta</dt>
                <dd className="text-xs bg-white p-3 rounded-xl border border-[#22261c]/10">
                  {detailBooking.notes || 'Tidak ada catatan tambahan.'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminPaymentVerification: React.FC = () => {
  const { db, verifyPayment } = useStudio();
  const [filter, setFilter] = useState<'all' | PaymentStatus>('all');
  const [inspectPayment, setInspectPayment] = useState<Payment | null>(null);
  const [verificationNote, setVerificationNote] = useState('');

  const filtered = db.payments.filter((p) =>
    filter === 'all' ? true : p.status === filter
  );

  const openInspect = (payment: Payment) => {
    setInspectPayment(payment);
    setVerificationNote(payment.verificationNote || '');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#22261c]">
            Payment Verification
          </h2>
          <p className="text-sm text-[#59604d]">
            Periksa bukti transfer manual peserta. Menyetujui pembayaran otomatis mengonfirmasi booking & memperbarui kuota.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white border border-[#22261c]/10">
          {(
            ['all', 'Waiting for Verification', 'Paid', 'Rejected', 'Unpaid'] as const
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === st
                  ? 'bg-[#d94d86] text-white'
                  : 'text-[#59604d] hover:text-[#22261c]'
              }`}
            >
              {st === 'all' ? 'Semua' : st}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#22261c]/10 overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#59604d]">
            Tidak ada data pembayaran untuk filter ini.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#22261c]/10 text-xs font-semibold text-[#59604d] bg-[#f6f0e8]/60">
                <th className="py-3 px-4">Booking ID</th>
                <th className="py-3 px-4">Peserta</th>
                <th className="py-3 px-4 text-right">Nominal</th>
                <th className="py-3 px-4">Bukti Transfer</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#22261c]/10 text-sm">
              {filtered.map((payment) => {
                const booking = db.bookings.find((b) => b.id === payment.bookingId);
                return (
                  <tr key={payment.id} className="hover:bg-[#f6f0e8]/40">
                    <td className="py-3 px-4 font-mono text-xs font-bold text-[#5e8a17]">
                      {payment.bookingCode}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#22261c]">
                        {booking?.fullName || '-'}
                      </p>
                      <p className="text-xs text-[#59604d]">
                        {formatDateTime(payment.submittedAt)}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right font-bold tabular-nums">
                      {formatIDR(payment.amount)}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {payment.proofImageUrl ? (
                        <button
                          type="button"
                          onClick={() => openInspect(payment)}
                          className="inline-flex items-center gap-1.5 text-[#5e8a17] font-semibold hover:underline"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Lihat Bukti</span>
                        </button>
                      ) : (
                        <span className="text-[#59604d]">Belum diunggah</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <PaymentStatusLabel status={payment.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openInspect(payment)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#5e8a17] hover:bg-[#4b7011] text-white text-xs font-semibold whitespace-nowrap"
                      >
                        Periksa
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Proof Inspection & Verification Modal */}
      {inspectPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#22261c]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-3xl bg-[#f6f0e8] border border-[#22261c]/15 p-6 sm:p-8 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#5e8a17]">
                  {inspectPayment.bookingCode}
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#22261c]">
                  Verifikasi Pembayaran Manual
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectPayment(null)}
                className="p-1.5 rounded-lg hover:bg-[#ede4d8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#22261c]/10 p-4 flex items-center justify-between">
              <span className="text-sm text-[#59604d]">Nominal Tagihan</span>
              <span className="text-xl font-bold text-[#22261c] tabular-nums">
                {formatIDR(inspectPayment.amount)}
              </span>
            </div>

            {inspectPayment.proofImageUrl ? (
              <div className="rounded-2xl overflow-hidden border border-[#22261c]/15 bg-white">
                <img
                  src={inspectPayment.proofImageUrl}
                  alt={`Bukti transfer ${inspectPayment.bookingCode}`}
                  className="w-full max-h-72 object-contain bg-[#ede4d8]"
                />
                <div className="px-4 py-2 text-xs text-[#59604d] border-t border-[#22261c]/10">
                  File: {inspectPayment.proofFileName} · Dikirim{' '}
                  {formatDateTime(inspectPayment.submittedAt)}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#ede4d8] p-6 text-center text-sm text-[#59604d]">
                Peserta belum mengunggah bukti transfer.
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#22261c] mb-1.5">
                Catatan Verifikasi Admin
              </label>
              <textarea
                rows={2}
                value={verificationNote}
                onChange={(e) => setVerificationNote(e.target.value)}
                placeholder="Contoh: Mutasi BCA terkonfirmasi / Nominal transfer kurang..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22261c]/15 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  verifyPayment(inspectPayment.id, false, verificationNote);
                  setInspectPayment(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#d94d86] text-[#b93a6e] hover:bg-[#f3a2c4]/25 text-sm font-semibold"
              >
                <X className="w-4 h-4" />
                <span>Tolak Pembayaran</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  verifyPayment(inspectPayment.id, true, verificationNote);
                  setInspectPayment(null);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#5e8a17] hover:bg-[#4b7011] text-white text-sm font-semibold"
              >
                <Check className="w-4 h-4" />
                <span>Setujui & Konfirmasi Booking</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
