import { formatDate } from "@/features/reservation/date";
import { addMonths, eachDayOfInterval, endOfMonth, format, getDay, parseISO, startOfMonth } from "date-fns";
import { useState } from "react";

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

interface Props {
  date: string; // "2026-12-31"
  min: string;
  onChange: (date: string) => void;
}

export default function Calendar({ date, min, onChange }: Props) {
  const [month, setMonth] = useState(() => startOfMonth(parseISO(date))) // 지금 보고 있는 달
  const days = eachDayOfInterval({ start: month, end: endOfMonth(month) })

  return (
    <fieldset className="calendar" aria-label="날짜">
      <div className="calendar-header">
        <button
          type="button"
          className="icon-button"
          aria-label="이전 달"
          disabled={month <= startOfMonth(parseISO(min))}
          onClick={() => setMonth((prev) => addMonths(prev, -1))}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <h2 aria-live="polite">{format(month, 'yyyy년 M월')}</h2>
        <button
          type="button"
          className="icon-button"
          aria-label="다음 달"
          onClick={() => setMonth((prev) => addMonths(prev, 1))}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="calendar-days">
        {WEEKDAYS.map((weekday) => <span className="weekday" key={weekday} aria-hidden>{weekday}</span>)}
        {days.map((day, i) => {
          const value = format(day, 'yyyy-MM-dd')

          return (
            // 1일을 요일에 맞는 칸에 두면 나머지 날짜는 뒤따라 채워진다
            <label className="day" key={value} style={i === 0 ? { gridColumnStart: getDay(day) + 1 } : undefined}>
              <input
                type="radio"
                name="date"
                aria-label={formatDate(value)}
                checked={value === date}
                disabled={value < min}
                onChange={() => onChange(value)}
              />
              {day.getDate()}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
