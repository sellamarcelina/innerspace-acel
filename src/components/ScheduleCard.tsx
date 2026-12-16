import React from 'react';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { Workshop, WorkshopSession } from '../types/workshop';
import { formatIDR, formatReadableDate } from '../utils/formatters';
import { SessionStatusLabel } from './StatusIndicator';

interface ScheduleCardProps {
  session: WorkshopSession;
  workshop: Workshop;
  onBookSession: (workshopId: string, sessionId: string) => void;
}

export const ScheduleCard: React.FC<ScheduleCardProps> = ({
  session,
  workshop,
  onBookSession,
}) => {
  const { getSessionAvailability } = useStudio();
  const availability = getSessionAvailability(session.id);
  const canBook =
    availability.status === 'Available' || availability.status === 'Almost Full';

  return (
    <article className="flex flex-col justify-between rounded-3xl bg-white/80 border border-[#22261c]/10 p-6 transition-transform duration-200 hover:-translate-y-0.5 shadow-xs">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#5e8a17]">
              {workshop.title}
            </p>
            <h3 className="font-serif text-xl font-semibold text-[#22261c] mt-1">
              {session.sessionName}
            </h3>
          </div>
          <SessionStatusLabel status={availability.status} />
        </div>

        <div className="mt-5 space-y-2.5 text-sm text-[#59604d]">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-[#5e8a17] shrink-0" />
            <span className="tabular-nums">
              {session.dayName}, {formatReadableDate(session.date)}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#5e8a17] shrink-0" />
            <span className="tabular-nums">
              {session.timeRange} · {session.duration}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#d94d86] shrink-0" />
            <span>{session.location}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-[#22261c]/10">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 text-xs text-[#59604d]">
            <Users className="w-4 h-4 text-[#5e8a17]" />
            <span className="tabular-nums">
              <strong className="text-[#22261c] font-semibold">
                {availability.availableSeats}
              </strong>{' '}
              / {session.quota} kursi tersedia
            </span>
          </div>
          <span className="text-base font-bold text-[#22261c] tabular-nums">
            {formatIDR(workshop.price)}
          </span>
        </div>

        <button
          type="button"
          disabled={!canBook}
          onClick={() => onBookSession(workshop.id, session.id)}
          className={`w-full py-3 px-4 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
            canBook
              ? 'bg-[#5e8a17] hover:bg-[#4b7011] text-white'
              : 'bg-[#ede4d8] text-[#59604d] cursor-not-allowed'
          }`}
        >
          {canBook
            ? 'Book This Session'
            : availability.status === 'Fully Booked'
              ? 'Session Fully Booked'
              : 'Registration Closed'}
        </button>
      </div>
    </article>
  );
};
