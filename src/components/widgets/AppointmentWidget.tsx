'use client';

import { useState } from 'react';
import { WidgetCard, CtaButton } from './shared';

interface Props {
  specialistName?: string;
  context?: string;
  /** Pošle zvolený termín do konverzace. Widget sám nic nerezervuje. */
  onSend?: (text: string) => void;
}

const CalendarIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const DAYS = ['Po', 'Út', 'St', 'Čt', 'Pá'];

function getNextWeekdays(count: number): { label: string; date: string; dayName: string }[] {
  const result: { label: string; date: string; dayName: string }[] = [];
  const now = new Date();
  let d = new Date(now);
  d.setDate(d.getDate() + 1);

  while (result.length < count) {
    const dow = d.getDay();
    if (dow >= 1 && dow <= 5) {
      result.push({
        label: `${d.getDate()}.${d.getMonth() + 1}.`,
        date: d.toISOString().split('T')[0],
        dayName: DAYS[dow - 1],
      });
    }
    d.setDate(d.getDate() + 1);
  }
  return result;
}

const TIME_SLOTS = ['9:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];

export function AppointmentWidget({ specialistName, context, onSend }: Props) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const days = getNextWeekdays(5);

  // Dřív widget hlásil „Termín zarezervován" a slíbil potvrzení e-mailem,
  // ačkoli nic neodesílal. Teď jen předá preferovaný termín do konverzace;
  // termín platí až po potvrzení specialistou.
  const handleConfirm = () => {
    const day = days.find(d => d.date === selectedDate);
    onSend?.(`Preferuji konzultaci ${day?.dayName} ${day?.label} v ${selectedTime}.`);
    setConfirmed(true);
  };

  if (confirmed) {
    const day = days.find(d => d.date === selectedDate);
    return (
      <WidgetCard label="Rezervace termínu" icon={CalendarIcon}>
        <div className="text-center py-4">
          <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <p className="text-sm font-medium text-on-surface mb-1">Preferovaný termín předán</p>
          <p className="text-[13px] text-on-surface/60">
            {day?.dayName} {day?.label} v {selectedTime}
          </p>
          {specialistName && (
            <p className="text-[12px] text-on-surface/40 mt-1">
              Specialista: {specialistName}
            </p>
          )}
          <p className="text-[11px] text-on-surface/40 mt-3">
            Termín zatím není potvrzený. Platí až poté, co ho specialista potvrdí. K tomu potřebuje váš kontakt.
          </p>
        </div>
      </WidgetCard>
    );
  }

  return (
    <WidgetCard label="Rezervace termínu" icon={CalendarIcon}>
      {context && (
        <p className="text-[12px] text-on-surface/60 mb-3">{context}</p>
      )}

      {/* Date selection */}
      <p className="text-[11px] font-medium uppercase tracking-wider text-on-surface/40 mb-2">
        Vyberte den
      </p>
      <div className="flex gap-1.5 mb-4">
        {days.map((day, i) => (
          <button
            key={day.date}
            onClick={() => setSelectedDate(day.date)}
            className={`flex-1 py-2 px-1 rounded-lg text-center transition-all animate-in slide-in-from-bottom-1 fade-in ${
              selectedDate === day.date
                ? 'bg-primary text-white'
                : 'bg-surface-container-low text-on-surface/80 hover:bg-surface-container-high'
            }`}
            style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'both' }}
          >
            <div className="text-[10px] font-medium">{day.dayName}</div>
            <div className="text-xs font-semibold mt-0.5">{day.label}</div>
          </button>
        ))}
      </div>

      {/* Time selection */}
      {selectedDate && (
        <>
          <p className="text-[11px] font-medium uppercase tracking-wider text-on-surface/40 mb-2">
            Vyberte čas
          </p>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {TIME_SLOTS.map((time, i) => (
              <button
                key={time}
                onClick={() => setSelectedTime(time)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all animate-in slide-in-from-bottom-1 fade-in ${
                  selectedTime === time
                    ? 'bg-primary text-white'
                    : 'bg-surface-container-low text-on-surface/80 hover:bg-surface-container-high'
                }`}
                style={{ animationDelay: `${i * 30}ms`, animationFillMode: 'both' }}
              >
                {time}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Confirm */}
      {selectedDate && selectedTime && (
        <CtaButton onClick={handleConfirm}>
          Navrhnout termín {days.find(d => d.date === selectedDate)?.dayName} {days.find(d => d.date === selectedDate)?.label} v {selectedTime}
        </CtaButton>
      )}

      <div className="mt-3 pt-3 border-t border-outline-variant/30">
        <p className="text-[11px] text-on-surface/40 leading-relaxed">
          Konzultace je nezávazná. Zvolený čas je návrh, specialista ho potvrdí.
        </p>
      </div>
    </WidgetCard>
  );
}
