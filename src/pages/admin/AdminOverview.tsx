import React, { useMemo } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { BookingStatusLabel, PaymentStatusLabel } from '../../components/StatusIndicator';
import { useStudio } from '../../context/StudioContext';
import { formatDateTime, formatIDR, formatReadableDate } from '../../utils/formatters';

interface AdminOverviewProps {
  onSelectTab: (tab: string) => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({ onSelectTab }) => {
  const { db, getSessionAvailability } = useStudio();

  const stats = useMemo(() => {
    const activeBookings = db.bookings.filter((b) => b.bookingStatus !== 'Cancelled');
    const totalParticipants = activeBookings.reduce((sum, b) => sum + b.participantCount, 0);
    const totalBookings = db.bookings.length;
    const confirmedBookings = db.bookings.filter((b) => b.bookingStatus === 'Confirmed').length;
    const verifiedPayments = db.payments.filter((p) => p.status === 'Paid');
    const pendingVerification = db.payments.filter(
      (p) => p.status === 'Waiting for Verification'
    ).length;
    const totalSessions = db.sessions.length;
    const verifiedRevenue = verifiedPayments.reduce((sum, p) => sum + p.amount, 0);

    return {
      totalParticipants,
      totalBookings,
      confirmedBookings,
      verifiedPaymentsCount: verifiedPayments.length,
      pendingVerification,
      totalSessions,
      verifiedRevenue,
    };
  }, [db.bookings, db.payments, db.sessions.length]);

  const sessionStats = useMemo(() => {
    return db.sessions
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((session) => {
        const ws = db.workshops.find((w) => w.id === session.workshopId);
        const avail = getSessionAvailability(session.id);
        const occupancyPct =
          session.quota > 0
            ? Math.min(100, Math.round((avail.confirmedSeats / session.quota) * 100))
            : 0;
        return {
          session,
          workshopTitle: ws?.title || 'Workshop',
          avail,
          occupancyPct,
        };
      });
  }, [db.sessions, db.workshops, getSessionAvailability]);

  const workshopPerformance = useMemo(() => {
    return db.workshops.map((ws) => {
      const wsBookings = db.bookings.filter((b) => b.workshopId === ws.id);
      const confirmedSeats = wsBookings
        .filter((b) => b.bookingStatus === 'Confirmed')
        .reduce((sum, b) => sum + b.participantCount, 0);
      const verifiedRevenue = wsBookings
        .filter((b) => {
          const pay = db.payments.find((p) => p.bookingId === b.id);
          return pay?.status === 'Paid';
        })
        .reduce((sum, b) => sum + b.totalAmount, 0);
      const sessionCount = db.sessions.filter((s) => s.workshopId === ws.id).length;

      return {
        ws,
        bookingCount: wsBookings.length,
        confirmedSeats,
        verifiedRevenue,
        sessionCount,
      };
    });
  }, [db.bookings, db.payments, db.sessions, db.workshops]);

  const kpiCards = [
    {
      label: 'Total Peserta Terdaftar',
      value: stats.totalParticipants,
      sub: `${stats.totalBookings} total booking`,
      icon: <Users className="w-4 h-4 text-[#5e8a17]" />,
    },
    {
      label: 'Booking Confirmed',
      value: stats.confirmedBookings,
      sub: `${stats.totalSessions} sesi terjadwal`,
      icon: <CalendarCheck className="w-4 h-4 text-[#5e8a17]" />,
    },
    {
      label: 'Pembayaran Terverifikasi',
      value: stats.verifiedPaymentsCount,
      sub: `${stats.pendingVerification} menunggu verifikasi`,
      icon: <CheckCircle2 className="w-4 h-4 text-[#5e8a17]" />,
    },
    {
      label: 'Pendapatan Terverifikasi',
      value: formatIDR(stats.verifiedRevenue),
      sub: 'Dari status Paid',
      icon: <Wallet className="w-4 h-4 text-[#d94d86]" />,
      isCurrency: true,
    },
  ];

  const maxSeatsInChart = Math.max(
    1,
    ...sessionStats.map((item) => item.session.quota)
  );

  return (
    <div className="space-y-8">
      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl bg-white border border-[#22261c]/10 p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#59604d]">{card.label}</span>
              <div className="w-8 h-8 rounded-xl bg-[#f6f0e8] flex items-center justify-center shrink-0">
                {card.icon}
              </div>
            </div>
            <div className="mt-3">
              <p
                className={`font-serif font-bold text-[#22261c] tabular-nums ${
                  card.isCurrency ? 'text-xl sm:text-2xl' : 'text-3xl'
                }`}
              >
                {card.value}
              </p>
              <p className="text-xs text-[#59604d] mt-1 tabular-nums">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Pending Payment Alert Strip (if any) */}
      {stats.pendingVerification > 0 && (
        <div className="rounded-2xl bg-[#f3a2c4]/30 border border-[#d94d86]/30 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-[#b93a6e] shrink-0" />
            <p className="text-sm text-[#22261c]">
              Ada <strong className="tabular-nums">{stats.pendingVerification}</strong> bukti transfer yang menunggu verifikasi manual Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('payments')}
            className="px-4 py-2 rounded-xl bg-[#d94d86] hover:bg-[#b93a6e] text-white text-xs font-semibold whitespace-nowrap"
          >
            Periksa Pembayaran
          </button>
        </div>
      )}

      {/* Charts & Session Occupancy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Session Registration Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#22261c]/10 p-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#22261c]">
                Grafik Pendaftar & Okupansi Sesi
              </h2>
              <p className="text-xs text-[#59604d] mt-0.5">
                Perbandingan kursi terkonfirmasi, pending, dan total kuota setiap sesi
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#59604d]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#5e8a17]" /> Confirmed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#f3a2c4]" /> Pending
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {sessionStats.map(({ session, workshopTitle, avail, occupancyPct }) => {
              const confirmedWidth = Math.round(
                (avail.confirmedSeats / maxSeatsInChart) * 100
              );
              const pendingWidth = Math.round(
                (avail.pendingSeats / maxSeatsInChart) * 100
              );
              const quotaWidth = Math.round((session.quota / maxSeatsInChart) * 100);

              return (
                <div key={session.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#22261c]">
                      {session.sessionName}{' '}
                      <span className="font-normal text-[#59604d]">
                        ({workshopTitle} · {formatReadableDate(session.date)})
                      </span>
                    </span>
                    <span className="font-mono text-[#22261c] tabular-nums">
                      {avail.confirmedSeats}/{session.quota} ({occupancyPct}%)
                    </span>
                  </div>
                  <div className="relative h-3.5 rounded-full bg-[#f6f0e8] overflow-hidden border border-[#22261c]/10">
                    <div
                      className="absolute inset-y-0 left-0 bg-[#ede4d8]"
                      style={{ width: `${quotaWidth}%` }}
                    />
                    <div
                      className="absolute inset-y-0 left-0 bg-[#5e8a17] transition-all duration-300"
                      style={{ width: `${confirmedWidth}%` }}
                    />
                    <div
                      className="absolute inset-y-0 bg-[#f3a2c4] transition-all duration-300"
                      style={{
                        left: `${confirmedWidth}%`,
                        width: `${Math.min(100 - confirmedWidth, pendingWidth)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workshop Performance */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#22261c]/10 p-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <h2 className="font-serif text-xl font-bold text-[#22261c]">
              Workshop Performance
            </h2>
            <TrendingUp className="w-4 h-4 text-[#5e8a17]" />
          </div>

          <div className="space-y-4">
            {workshopPerformance.map((item) => (
              <div
                key={item.ws.id}
                className="p-4 rounded-xl bg-[#f6f0e8]/70 border border-[#22261c]/10 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#22261c] truncate">
                    {item.ws.title}
                  </p>
                  <p className="text-xs text-[#59604d] mt-0.5 tabular-nums">
                    {item.sessionCount} sesi · {item.confirmedSeats} kursi terkonfirmasi
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-[#5e8a17] tabular-nums">
                    {formatIDR(item.verifiedRevenue)}
                  </p>
                  <p className="text-xs text-[#59604d] tabular-nums">
                    {item.bookingCount} booking
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings & Recent Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <div className="rounded-2xl bg-white border border-[#22261c]/10 p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="font-serif text-xl font-bold text-[#22261c]">Recent Bookings</h2>
            <button
              type="button"
              onClick={() => onSelectTab('bookings')}
              className="text-xs font-semibold text-[#5e8a17] hover:underline"
            >
              Lihat Semua →
            </button>
          </div>
          <div className="divide-y divide-[#22261c]/10">
            {db.bookings.slice(0, 5).map((b) => {
              const ws = db.workshops.find((w) => w.id === b.workshopId);
              return (
                <div
                  key={b.id}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#22261c] truncate">
                      {b.fullName}{' '}
                      <span className="font-mono text-xs text-[#59604d]">
                        ({b.bookingCode})
                      </span>
                    </p>
                    <p className="text-xs text-[#59604d] truncate">
                      {ws?.title} · {b.participantCount} orang
                    </p>
                  </div>
                  <BookingStatusLabel status={b.bookingStatus} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="rounded-2xl bg-white border border-[#22261c]/10 p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#d94d86]" />
              <h2 className="font-serif text-xl font-bold text-[#22261c]">
                Recent Payments
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('payments')}
              className="text-xs font-semibold text-[#d94d86] hover:underline"
            >
              Verifikasi →
            </button>
          </div>
          <div className="divide-y divide-[#22261c]/10">
            {db.payments.slice(0, 5).map((p) => (
              <div
                key={p.id}
                className="py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs font-bold text-[#22261c]">
                    {p.bookingCode}
                  </p>
                  <p className="text-xs text-[#59604d] tabular-nums mt-0.5">
                    {formatIDR(p.amount)} · {formatDateTime(p.submittedAt)}
                  </p>
                </div>
                <PaymentStatusLabel status={p.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
