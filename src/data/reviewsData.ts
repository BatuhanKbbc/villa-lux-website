import { Review } from '../types/villa';

export const REVIEWS_DATA: Review[] = [
  {
    id: 'rev-1',
    guestName: 'Zeynep & Emre Aksoy',
    city: 'İstanbul, Türkiye',
    date: '18 Temmuz 2026',
    rating: 5,
    villaId: 'villa-lux',
    stayType: {
      tr: 'Balayı Tatili (7 Gece)',
      en: 'Honeymoon Vacation (7 Nights)',
    },
    comment: {
      tr: 'Hayatımızın en huzurlu tatiliydi! Seydikemer’in doğası muazzam, villa tam anlamıyla dışarıdan görünmüyor ve bahçesinde meyve ağaçları arasında tam bir huzur sağlıyor. Aracı olmadan doğrudan rezervasyon yaptığımız için komisyon da ödemedik, ev sahipleri çok ilgiliydi. Kesinlikle tekrar geleceğiz!',
      en: 'The most peaceful vacation of our lives! The nature of Seydikemer is breathtaking, and the villa offers complete secluded privacy with its fruit trees and garden. Booking directly saved us agency fees!',
    },
    verified: true,
  },
  {
    id: 'rev-2',
    guestName: 'Mark & Sarah Thornton',
    city: 'London, UK',
    date: '3 Temmuz 2026',
    rating: 5,
    villaId: 'villa-lux',
    stayType: {
      tr: 'Aile Tatili (10 Gece)',
      en: 'Family Holiday (10 Nights)',
    },
    comment: {
      tr: 'Villa Lux’un geniş bahçesine ve korunaklı havuzuna bayıldık! Çocuklar bahçedeki pinpon masasından ve meyve ağaçlarından ayrılmak istemedi. Saklıkent Kanyonu’na sadece 10 dakika olması harika bir avantaj. Airbnb yerine doğrudan web sitesi üzerinden randevu aldık, WhatsApp iletişimi çok hızlıydı.',
      en: 'We fell in love with the private pool and spacious garden at Villa Lux! The kids adored the ping pong table and picking fresh fruits. Being only 10 minutes from Saklikent Canyon was a fantastic bonus. Direct WhatsApp booking saved us agency fees!',
    },
    verified: true,
  },
  {
    id: 'rev-3',
    guestName: 'Dr. Selim & Ayşe Yılmaz',
    city: 'Ankara, Türkiye',
    date: '24 Haziran 2026',
    rating: 5,
    villaId: 'villa-lux',
    stayType: {
      tr: 'Aile & Doğa Kaçamağı (5 Gece)',
      en: 'Family & Nature Retreat (5 Nights)',
    },
    comment: {
      tr: 'Kuş cıvıltıları ve doğanın dinginliği içinde uyanmak muazzam bir deneyim. Arka bostandan taze sebzeler toplayıp akşamları barbekü ve bahçe şöminesi başında oturmak tatilimizi unutulmaz kıldı. Odalar tertemiz, klima ve mutfak donanımı eksiksizdi.',
      en: 'Waking up to birdsong and peaceful nature was incredible. Picking fresh produce from the veggie garden and enjoying the outdoor BBQ and fire pit made our stay unforgettable. Spotlessly clean and fully equipped.',
    },
    verified: true,
  },
  {
    id: 'rev-4',
    guestName: 'Elena & Marco Rossi',
    city: 'Milan, Italy',
    date: '10 Haziran 2026',
    rating: 5,
    villaId: 'villa-lux',
    stayType: {
      tr: 'Romantik Çift Tatili (4 Gece)',
      en: 'Romantic Couple Stay (4 Nights)',
    },
    comment: {
      tr: 'Doğa içinde sessiz ve huzurlu bir kaçış arayanlar için kusursuz bir yer. Havuzun tamamen korunaklı olması büyük rahatlık. Seydikemer merkezine ve tarihi yerlere çok yakın. Ev sahibine her an ulaşabilmek ve ilgi alaka harikaydı!',
      en: 'The perfect place for those seeking a quiet and serene nature escape. Total pool privacy and close proximity to Saklikent and ancient spots. The hosts were wonderfully attentive!',
    },
    verified: true,
  },
];
