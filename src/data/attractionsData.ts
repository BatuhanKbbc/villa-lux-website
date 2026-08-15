import { Attraction } from '../types/villa';

export const ATTRACTIONS_DATA: Attraction[] = [
  {
    id: 'saklikent',
    name: 'Saklıkent Kanyonu Milli Parkı',
    category: 'canyon',
    distanceKm: 12,
    driveTimeMin: 15,
    image: 'https://i.ibb.co/JjMkdLmf/antalya-dental-travel-Saklikent-Canyon-1.webp',
    description: {
      tr: 'Avrupa’nın en derin kanyonlarından biri! Serin sularda yürüyüş yapabilir, kanyon ağzındaki tahta localarda taze alabalık yiyebilir ve nehirde rafting deneyimi yaşayabilirsiniz.',
      en: 'One of Europe\'s deepest canyons! Enjoy walking in cool waters, dining on fresh trout on wooden pavilions, and river rafting.',
    },
    highlights: {
      tr: ['18 km Uzunlukta Kanyon', 'Buz Gibi Nehir Suyu', 'Nehir Raftingi & Zipline', 'Ahşap İskele Restoranları'],
      en: ['18 km Long Canyon', 'Crystal Clear Cool River', 'River Rafting & Zipline', 'Wooden Deck Dining'],
    },
    mapCoordinates: { lat: 36.4741, lng: 29.4038 },
  },
  {
    id: 'tlos',
    name: 'Tlos Antik Kenti & Kaya Mezarları',
    category: 'ancient',
    distanceKm: 15,
    driveTimeMin: 18,
    image: 'https://i.ibb.co/SXMDNt2n/aa-picture-20250913-39100047.jpg',
    description: {
      tr: 'Likya medeniyetinin en eski ve en önemli merkezlerinden biri. Efsanevi kanatlı at Pegasus ve Bellerophon’un yaşadığına inanılan kral kaya mezarları, akropol ve stadyumuyla büyüleyici.',
      en: 'One of the oldest Lycian cities. Famous for royal rock tombs where mythological winged horse Pegasus is believed to have lived.',
    },
    highlights: {
      tr: ['Likya Kaya Mezarları', 'Akropol & Roma Hamamı', 'Panoramik Vadi Manzarası', 'Yaka Köyü Alabalık Tesisleri'],
      en: ['Lycian Rock Tombs', 'Acropolis & Roman Baths', 'Panoramic Valley View', 'Yaka Village Trout Farms'],
    },
    mapCoordinates: { lat: 36.5539, lng: 29.4217 },
  },
  {
    id: 'oludeniz',
    name: 'Ölüdeniz & Belcekız Plajı',
    category: 'beach',
    distanceKm: 35,
    driveTimeMin: 35,
    image: 'https://i.ibb.co/bkhDxST/oludeniz-279935061-b.jpg',
    description: {
      tr: 'Dünyanın en çok fotoğraflanan plajlarından biri. Turkuaz lagününde yüzebilir, Babadağ’dan (1960m) yapılan muhteşem yamaç paraşütünü izleyebilir veya uçuş deneyimi yaşayabilirsiniz.',
      en: 'One of the world\'s most photographed beaches. Swim in the turquoise Blue Lagoon or experience thrilling paragliding from Babadag Mountain.',
    },
    highlights: {
      tr: ['Mavi Bayraklı Lagün', 'Babadağ Yamaç Paraşütü', 'Kelebekler Vadisi Tekne Turu', 'Gün Batımı Kumsal Barı'],
      en: ['Blue Flag Lagoon', 'Babadag Paragliding', 'Butterfly Valley Boat Trips', 'Sunset Beach Bars'],
    },
    mapCoordinates: { lat: 36.5492, lng: 29.1154 },
  },
  {
    id: 'patara',
    name: 'Patara Kumsalı & Antik Kenti',
    category: 'beach',
    distanceKm: 40,
    driveTimeMin: 40,
    image: 'https://i.ibb.co/pVk2zYT/patara-kum-tepeleri-gezi-rehberi.png',
    description: {
      tr: '18 kilometre kesintisiz ince kumlu plajı ve Caretta Caretta kaplumbağalarıyla ünlüdür. Aynı zamanda dünyanın en eski demokratik meclis binasının bulunduğu antik kente ev sahipliği yapar.',
      en: 'Famous for its 18 km continuous golden sand beach and Caretta Caretta sea turtles, alongside the world\'s oldest democratic parliament building.',
    },
    highlights: {
      tr: ['18 km İnce Kumul Sahil', 'Caretta Caretta Yumurtlama Alanı', 'Likya Birliği Meclisi', 'Dünyanın En Eski Deniz Feneri'],
      en: ['18 km Golden Dune Beach', 'Caretta Caretta Nesting Site', 'Lycian League Parliament', 'World\'s Oldest Lighthouse'],
    },
    mapCoordinates: { lat: 36.2605, lng: 29.3142 },
  },
  {
    id: 'kaputas',
    name: 'Kaputaş Plajı',
    category: 'beach',
    distanceKm: 65,
    driveTimeMin: 55,
    image: 'https://i.ibb.co/fYDkG8DB/ig-antalya-goturkey.jpg',
    description: {
      tr: 'İki sarp falez arasındaki kanyon ağzında yer alan doğa harikası turkuaz koy. Kalkan ile Kaş yolu üzerinde mutlaka durulması gereken simgesel bir plajdır.',
      en: 'A natural wonder turquoise cove located at a canyon mouth between steep cliffs along the scenic Kalkan-Kas coastal road.',
    },
    highlights: {
      tr: ['Turkuaz ve Saf Deniz', 'Kanyon Ağzı Kumsalı', 'Sahil Kafe & Tesisler', 'Muhteşem Fotoğraf Noktası'],
      en: ['Vibrant Turquoise Waters', 'Canyon Mouth Beach', 'Beachside Café', 'Iconic Photography Spot'],
    },
    mapCoordinates: { lat: 36.2291, lng: 29.4491 },
  },
  {
    id: 'kas',
    name: 'Kaş Merkezi & Marina',
    category: 'town',
    distanceKm: 75,
    driveTimeMin: 65,
    image: 'https://i.ibb.co/JWMDL48g/493-kas-uzun-carsi.webp',
    description: {
      tr: 'Akdeniz’in bohem ve şık kıyı kasabası. Begonvillerle süslü taş sokaklar, gurme deniz ürünleri restoranları, dünya standartlarında dalış noktaları ve Meis adası manzarası.',
      en: 'A charming Mediterranean coastal town famous for bougainvillea-lined stone streets, gourmet seafood, and world-class scuba diving.',
    },
    highlights: {
      tr: ['Uzun Çarşı Taş Sokaklar', 'Antik Antiphellos Tiyatrosu', 'Dalış ve Tekne Turları', 'Meis Adası (Kastellorizo) Manzarası'],
      en: ['Old Town Stone Streets', 'Ancient Antiphellos Theatre', 'Scuba Diving Spots', 'Views of Kastellorizo Island'],
    },
    mapCoordinates: { lat: 36.2001, lng: 29.6358 },
  },
];
