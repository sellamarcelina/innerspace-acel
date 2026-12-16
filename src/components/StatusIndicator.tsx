import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Lock,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { BookingStatus, PaymentStatus, SessionStatus } from '../types/workshop';

export const SessionStatusLabel: React.FC<{ status: SessionStatus }> = ({ status }) => {
  const config: Record<
    SessionStatus,
    { icon: React.ReactNode; textClass: string; bgClass: string }
  > = {
    Available: {
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-[#4b7011]',
      bgClass: 'bg-[#dce8b8]/80 border-[#5e8a17]/20',
    },
    'Almost Full': {
      icon: <Sparkles className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-[#b93a6e]',
      bgClass: 'bg-[#f3a2c4]/40 border-[#d94d86]/25',
    },
    'Fully Booked': {
      icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-[#7c4d12]',
      bgClass: 'bg-[#ede4d8] border-[#22261c]/15',
    },
    Closed: {
      icon: <Lock className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-[#59604d]',
      bgClass: 'bg-[#ede4d8] border-[#22261c]/10',
    },
  };

  const current = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 ${current.bgClass} ${current.textClass}`}
    >
      {current.icon}
      <span>{status}</span>
    </span>
  );
};

export const BookingStatusLabel: React.FC<{ status: BookingStatus }> = ({ status }) => {
  const config: Record<
    BookingStatus,
    { icon: React.ReactNode; textClass: string; bgClass: string }
  > = {
    Confirmed: {
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-[#4b7011]',
      bgClass: 'bg-[#dce8b8]/80 border-[#5e8a17]/25',
    },
    Pending: {
      icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-[#8a5a14]',
      bgClass: 'bg-[#f3a2c4]/25 border-[#d94d86]/20',
    },
    Cancelled: {
      icon: <XCircle className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-[#a12848]',
      bgClass: 'bg-[#ede4d8] border-[#22261c]/15',
    },
  };
  const current = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 ${current.bgClass} ${current.textClass}`}
    >
      {current.icon}
      <span>{status}</span>
    </span>
  );
};

export const PaymentStatusLabel: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  const config: Record<
    PaymentStatus,
    { icon: React.ReactNode; textClass: string; bgClass: string }
  > = {
    Paid: {
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-[#4b7011]',
      bgClass: 'bg-[#dce8b8]/85 border-[#5e8a17]/25',
    },
    'Waiting for Verification': {
      icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-[#b93a6e]',
      bgClass: 'bg-[#f3a2c4]/40 border-[#d94d86]/25',
    },
    Unpaid: {
      icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-[#7c4d12]',
      bgClass: 'bg-[#ede4d8] border-[#22261c]/15',
    },
    Rejected: {
      icon: <XCircle className="w-3.5 h-3.5 shrink-0" />,
      textClass: 'text-[#a12848]',
      bgClass: 'bg-[#f3a2c4]/55 border-[#d94d86]/40',
    },
  };
  const current = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 ${current.bgClass} ${current.textClass}`}
    >
      {current.icon}
      <span>{status}</span>
    </span>
  );
};
