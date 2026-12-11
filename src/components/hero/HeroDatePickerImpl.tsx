import DatePicker, { registerLocale } from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { tr, enUS } from 'date-fns/locale';
import type { HeroDatePickerProps } from './HeroDatePicker';

registerLocale('tr', tr);
registerLocale('en', enUS);

/**
 * react-datepicker + date-fns ana pakette yer kaplamasın diye bu modül
 * HeroDatePicker tarafından tembel (lazy) olarak yüklenir.
 */
export default function HeroDatePickerImpl({
  selected,
  onChange,
  selectsStart,
  selectsEnd,
  startDate,
  endDate,
  minDate,
  locale,
  dateFormat,
  className,
}: HeroDatePickerProps) {
  return (
    <DatePicker
      selected={selected}
      onChange={(date: Date | null) => onChange(date)}
      selectsStart={selectsStart}
      selectsEnd={selectsEnd}
      startDate={startDate}
      endDate={endDate}
      minDate={minDate}
      locale={locale}
      dateFormat={dateFormat}
      className={className}
    />
  );
}
