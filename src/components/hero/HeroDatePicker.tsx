import React, { Suspense, lazy } from 'react';

export interface HeroDatePickerProps {
  selected: Date;
  onChange: (date: Date | null) => void;
  selectsStart?: boolean;
  selectsEnd?: boolean;
  startDate: Date;
  endDate: Date;
  minDate: Date;
  locale: 'tr' | 'en';
  dateFormat: string;
  className: string;
}

// Takvim bileşeni (react-datepicker + date-fns) ayrı bir paket olarak indirilir;
// ana sayfa JS paketi küçülür. Modül indirme işlemi hemen başlatılır, böylece
// kullanıcı tıklamadan önce hazır olur.
const loadImpl = () => import('./HeroDatePickerImpl');
const HeroDatePickerImpl = lazy(loadImpl);
if (typeof window !== 'undefined') {
  void loadImpl();
}

const formatDate = (d: Date, locale: 'tr' | 'en') => {
  try {
    return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return '';
  }
};

/**
 * Yüklenme sırasında react-datepicker'ın ürettiği DOM yapısının aynısını
 * (wrapper > input-container > input) gösterir — görünüm değişmez.
 */
export const HeroDatePicker: React.FC<HeroDatePickerProps> = (props) => (
  <Suspense
    fallback={
      <div className="react-datepicker-wrapper">
        <div className="react-datepicker__input-container">
          <input
            type="text"
            readOnly
            value={formatDate(props.selected, props.locale)}
            className={props.className}
          />
        </div>
      </div>
    }
  >
    <HeroDatePickerImpl {...props} />
  </Suspense>
);
