import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  fetchAirbnbCalendar,
  isDateBlocked,
  isRangeBlocked,
  getTodayDateStr,
  isDatePast,
  CalendarEvent,
} from '../../utils/icalParser';

interface AirbnbCalendarProps {
  checkIn: string;
  checkOut: string;
  onSelectDates: (checkIn: string, checkOut: string) => void;
  icalUrl?: string;
}

export const AirbnbCalendar: React.FC<AirbnbCalendarProps> = ({
  checkIn,
  checkOut,
  onSelectDates,
  icalUrl,
}) => {
  const { language, siteSettings } = useApp();

  // Current view month (0-indexed month)
  // Dynamic default to current month
  const [viewDate, setViewDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1));
  });

  const canGoPrev = useMemo(() => {
    const now = new Date();
    const currentMonthStart = new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1));
    return viewDate.getTime() > currentMonthStart.getTime();
  }, [viewDate]);

  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [selectingStage, setSelectingStage] = useState<'checkIn' | 'checkOut'>('checkIn');
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [rangeError, setRangeError] = useState<string | null>(null);

  const activeIcalUrl =
    icalUrl ||
    siteSettings.airbnbIcalUrl ||
    'https://www.airbnb.com/calendar/ical/1426703999556242871.ics?t=341cf3d6968f4f938d331f8f2d1d642d&locale=tr';

  // Fetch Airbnb iCal Data silently in the background
  const syncCalendar = async () => {
    try {
      const result = await fetchAirbnbCalendar(activeIcalUrl);
      if (result.success) {
        setBlockedDates(result.blockedDates);
        setEvents(result.events);
      }
    } catch (err) {
      console.error('Silent calendar sync error:', err);
    }
  };

  useEffect(() => {
    syncCalendar();
    // Silent background auto-sync every 60 seconds
    const interval = setInterval(() => {
      syncCalendar();
    }, 60000);
    return () => clearInterval(interval);
  }, [activeIcalUrl]);

  // Navigate months
  const handlePrevMonth = () => {
    setViewDate((prev) => new Date(Date.UTC(prev.getUTCFullYear(), prev.getUTCMonth() - 1, 1)));
  };

  const handleNextMonth = () => {
    setViewDate((prev) => new Date(Date.UTC(prev.getUTCFullYear(), prev.getUTCMonth() + 1, 1)));
  };

  // Generate calendar days for a specific month
  const getMonthDays = (baseDate: Date) => {
    const year = baseDate.getUTCFullYear();
    const month = baseDate.getUTCMonth();

    // First day of month
    const firstDay = new Date(Date.UTC(year, month, 1));
    // Day of week: 0 = Sun, 1 = Mon ... In Europe, Mon is 0
    let startDayOfWeek = firstDay.getUTCDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6; // Sunday becomes 6

    // Total days in month
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    const days: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];

    // Prev month padding days
    const prevMonthDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const prevDate = new Date(Date.UTC(year, month - 1, d));
      const mm = String(prevDate.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      days.push({
        dateStr: `${prevDate.getUTCFullYear()}-${mm}-${dd}`,
        dayNum: d,
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      days.push({
        dateStr: `${year}-${mm}-${dd}`,
        dayNum: d,
        isCurrentMonth: true,
      });
    }

    // Next month padding to fill complete grid of 35 or 42 cells
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining && days.length < 42; d++) {
      const nextDate = new Date(Date.UTC(year, month + 1, d));
      const mm = String(nextDate.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      days.push({
        dateStr: `${nextDate.getUTCFullYear()}-${mm}-${dd}`,
        dayNum: d,
        isCurrentMonth: false,
      });
    }

    return { year, month, days };
  };

  const month1 = useMemo(() => getMonthDays(viewDate), [viewDate]);
  const month2 = useMemo(() => {
    const nextMonthDate = new Date(Date.UTC(viewDate.getUTCFullYear(), viewDate.getUTCMonth() + 1, 1));
    return getMonthDays(nextMonthDate);
  }, [viewDate]);

  // Handle Date Click
  const handleDateClick = (dateStr: string) => {
    setRangeError(null);

    const isPast = isDatePast(dateStr);
    if (isPast) {
      setRangeError(
        language === 'tr'
          ? 'Geçmiş tarihler için rezervasyon yapılamaz. Lütfen güncel veya ileri bir tarih seçiniz.'
          : 'Past dates cannot be booked. Please pick an upcoming date.'
      );
      return;
    }

    // If date is blocked or past, cannot select
    if (isDateBlocked(dateStr, blockedDates, true)) {
      setRangeError(
        language === 'tr'
          ? 'Bu tarih doludur. Lütfen yeşil ile belirtilen müsait tarihleri seçiniz.'
          : 'This date is reserved. Please pick an available date.'
      );
      return;
    }

    if (selectingStage === 'checkIn' || !checkIn || (checkIn && checkOut)) {
      // First click: Pick checkIn
      onSelectDates(dateStr, '');
      setSelectingStage('checkOut');
    } else {
      // Second click: Pick checkOut
      if (dateStr <= checkIn) {
        // Clicked on or before checkIn -> treat as new checkIn
        onSelectDates(dateStr, '');
        setSelectingStage('checkOut');
      } else {
        // Check if there are any blocked dates between checkIn and dateStr
        if (isRangeBlocked(checkIn, dateStr, blockedDates, true)) {
          setRangeError(
            language === 'tr'
              ? 'Seçtiğiniz tarih aralığında rezerve edilmiş veya geçmiş günler bulunmaktadır. Lütfen kesintisiz müsait bir aralık belirleyiniz.'
              : 'Selected date range contains reserved or past dates. Please choose an uninterrupted stay range.'
          );
          return;
        }
        onSelectDates(checkIn, dateStr);
        setSelectingStage('checkIn');
      }
    }
  };

  // Month names
  const monthNamesTr = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
  ];
  const monthNamesEn = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const getMonthTitle = (year: number, month: number) => {
    const name = language === 'tr' ? monthNamesTr[month] : monthNamesEn[month];
    return `${name} ${year}`;
  };

  const weekdaysTr = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  const weekdaysEn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const activeWeekdays = language === 'tr' ? weekdaysTr : weekdaysEn;

  // Calculate selected nights
  const selectedNights = useMemo(() => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return 0;
    const [y1, m1, d1] = checkIn.split('-').map(Number);
    const [y2, m2, d2] = checkOut.split('-').map(Number);
    const dt1 = new Date(Date.UTC(y1, m1 - 1, d1));
    const dt2 = new Date(Date.UTC(y2, m2 - 1, d2));
    return Math.round((dt2.getTime() - dt1.getTime()) / (1000 * 60 * 60 * 24));
  }, [checkIn, checkOut]);

  // Render a Single Month Grid
  const renderMonthGrid = (monthData: { year: number; month: number; days: any[] }) => {
    return (
      <div className="flex-1 min-w-[280px]">
        {/* Month Header */}
        <div className="text-center font-bold text-base sm:text-lg mb-4 text-amber-400">
          {getMonthTitle(monthData.year, monthData.month)}
        </div>

        {/* Weekday Labels */}
        <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-semibold text-neutral-400">
          {activeWeekdays.map((day, idx) => (
            <div key={idx} className="py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {monthData.days.map((dayObj, idx) => {
            const { dateStr, dayNum, isCurrentMonth } = dayObj;
            const isPast = isDatePast(dateStr);
            const isBlocked = isDateBlocked(dateStr, blockedDates, true);
            const isCheckIn = dateStr === checkIn;
            const isCheckOut = dateStr === checkOut;

            // In range between checkIn and (checkOut or hoveredDate)
            const activeEnd = checkOut || (selectingStage === 'checkOut' ? hoveredDate : null);
            const isInRange =
              checkIn &&
              activeEnd &&
              dateStr > checkIn &&
              dateStr < activeEnd &&
              !isRangeBlocked(checkIn, activeEnd, blockedDates, true);

            // Styling determination
            let cellStyle = 'text-neutral-300 hover:bg-amber-500/20 hover:text-amber-300';
            let badgeText = '';

            if (!isCurrentMonth) {
              cellStyle = 'text-neutral-600 opacity-40 cursor-default';
            } else if (isBlocked) {
              cellStyle =
                'bg-rose-950/40 text-rose-400/70 line-through cursor-not-allowed border border-rose-900/30 hover:bg-rose-900/50';
              badgeText = 'Dolu';
            } else if (isCheckIn) {
              cellStyle = 'bg-amber-500 text-neutral-950 font-bold shadow-lg ring-2 ring-amber-300 scale-105 z-10';
            } else if (isCheckOut) {
              cellStyle = 'bg-amber-500 text-neutral-950 font-bold shadow-lg ring-2 ring-amber-300 scale-105 z-10';
            } else if (isInRange) {
              cellStyle = 'bg-amber-500/25 text-amber-200 font-semibold';
            } else {
              cellStyle = 'bg-neutral-900/80 text-emerald-300 hover:bg-amber-500/20 hover:text-amber-300 border border-neutral-800/80';
            }

            return (
              <button
                key={`${dateStr}-${idx}`}
                type="button"
                disabled={!isCurrentMonth || isBlocked}
                onClick={() => handleDateClick(dateStr)}
                onMouseEnter={() => {
                  if (selectingStage === 'checkOut' && isCurrentMonth && !isBlocked) {
                    setHoveredDate(dateStr);
                  }
                }}
                onMouseLeave={() => setHoveredDate(null)}
                className={`relative h-10 sm:h-12 rounded-xl flex flex-col items-center justify-center text-xs sm:text-sm font-medium transition-all ${cellStyle}`}
                title={
                  isBlocked
                    ? isPast
                      ? language === 'tr'
                        ? 'Geçmiş Tarih (Kapalı)'
                        : 'Past Date (Closed)'
                      : language === 'tr'
                      ? 'Dolu / Rezerve'
                      : 'Reserved / Unavailable'
                    : dateStr
                }
              >
                <span>{dayNum}</span>
                {isBlocked && isCurrentMonth && (
                  <span className="text-[9px] text-rose-400 font-normal leading-none opacity-80 flex items-center gap-0.5">
                    <Lock className="w-2 h-2" />
                  </span>
                )}
                {isCheckIn && (
                  <span className="text-[8px] uppercase tracking-tighter leading-none font-bold">
                    {language === 'tr' ? 'Giriş' : 'In'}
                  </span>
                )}
                {isCheckOut && (
                  <span className="text-[8px] uppercase tracking-tighter leading-none font-bold">
                    {language === 'tr' ? 'Çıkış' : 'Out'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full bg-neutral-950/90 border border-amber-500/30 rounded-3xl p-5 sm:p-7 shadow-2xl backdrop-blur-xl">
      {/* Calendar Header */}
      <div className="flex items-center justify-between gap-3 pb-5 mb-6 border-b border-neutral-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500/30 to-amber-500/10 p-0.5 flex items-center justify-center shadow-lg border border-amber-500/30">
            <div className="w-full h-full bg-neutral-950 rounded-[14px] flex items-center justify-center">
              <CalendarIcon className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span>{language === 'tr' ? 'Müsaitlik Takvimi' : 'Availability Calendar'}</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              {language === 'tr'
                ? 'Giriş ve çıkış yapmak istediğiniz tarihleri takvim üzerinden seçebilirsiniz'
                : 'Select your preferred check-in and check-out dates on the calendar'}
            </p>
          </div>
        </div>
      </div>

      {/* Range Error Alert */}
      {rangeError && (
        <div className="mb-5 p-3.5 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs sm:text-sm flex items-start gap-2.5 animate-shake">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">{rangeError}</div>
        </div>
      )}

      {/* Month Navigation Bar */}
      <div className="flex items-center justify-between mb-6 px-1">
        <button
          type="button"
          onClick={handlePrevMonth}
          disabled={!canGoPrev}
          className={`p-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all flex items-center gap-1 ${
            canGoPrev
              ? 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 text-neutral-300 hover:text-white cursor-pointer'
              : 'bg-neutral-950 border-neutral-900 text-neutral-600 opacity-40 cursor-not-allowed'
          }`}
        >
          <ChevronLeft className="w-4 h-4 text-amber-400" />
          <span className="hidden sm:inline">{language === 'tr' ? 'Önceki Ay' : 'Previous'}</span>
        </button>

        <div className="text-xs sm:text-sm text-neutral-400 font-medium">
          {selectingStage === 'checkIn'
            ? language === 'tr'
              ? '👉 Lütfen Giriş Tarihini Seçiniz'
              : '👉 Please Select Check-In Date'
            : language === 'tr'
            ? '👉 Lütfen Çıkış Tarihini Seçiniz'
            : '👉 Please Select Check-Out Date'}
        </div>

        <button
          type="button"
          onClick={handleNextMonth}
          className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white transition-all flex items-center gap-1 text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <span className="hidden sm:inline">{language === 'tr' ? 'Sonraki Ay' : 'Next'}</span>
          <ChevronRight className="w-4 h-4 text-amber-400" />
        </button>
      </div>

      {/* Dual Month Calendar Grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {renderMonthGrid(month1)}
        <div className="hidden md:block">{renderMonthGrid(month2)}</div>
      </div>

      {/* Legend & Instructions */}
      <div className="mt-8 pt-5 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-neutral-900 border border-neutral-700 text-emerald-400 inline-flex items-center justify-center text-[10px] font-bold">
              ●
            </span>
            <span className="text-neutral-300">{language === 'tr' ? 'Müsait Günler' : 'Available'}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-rose-950/60 border border-rose-800 text-rose-400 inline-flex items-center justify-center text-[10px] font-bold line-through">
              <Lock className="w-2 h-2" />
            </span>
            <span className="text-neutral-300">{language === 'tr' ? 'Dolu / Kapalı Günler' : 'Booked / Closed'}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-amber-500 text-neutral-950 inline-flex items-center justify-center text-[10px] font-bold">
              ✓
            </span>
            <span className="text-neutral-300">{language === 'tr' ? 'Seçili Giriş / Çıkış' : 'Selected Dates'}</span>
          </div>
        </div>

        {/* Selected Date Summary & Clear Button */}
        {(checkIn || checkOut) && (
          <div className="flex items-center gap-3">
            <div className="text-xs text-amber-300 font-semibold">
              {checkIn && !checkOut && (
                <span>
                  {language === 'tr' ? `Giriş: ${checkIn}` : `Check-In: ${checkIn}`} (
                  {language === 'tr' ? 'Çıkış seçiniz' : 'Pick checkout'})
                </span>
              )}
              {checkIn && checkOut && (
                <span>
                  {checkIn} → {checkOut} ({selectedNights} {language === 'tr' ? 'Gece' : 'Nights'})
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectDates('', '');
                setSelectingStage('checkIn');
                setRangeError(null);
              }}
              className="text-[11px] underline text-neutral-400 hover:text-white"
            >
              {language === 'tr' ? 'Temizle' : 'Reset'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
