const fs = require('fs');
let code = fs.readFileSync('src/components/booking/BookingSection.tsx', 'utf8');

const replacement = `  // WhatsApp reservation request generator
  const handleWhatsAppBooking = () => {
    const villaName = selectedVilla?.name || 'Villa Lux Saklıkent';

    let textTr = '';
    let textEn = '';

    if (checkIn && checkOut) {
      textTr = 'Merhaba Villa Lux Group! ' + villaName + ' için takviminizden müsait tarihleri seçtim ve doğrudan rezervasyon talebinde bulunmak istiyorum:\\n\\n' +
        '📅 Giriş Tarihi: ' + formatDateDisplay(checkIn) + '\\n' +
        '📅 Çıkış Tarihi: ' + formatDateDisplay(checkOut) + '\\n' +
        '🌙 Konaklama Süresi: ' + nights + ' Gece\\n' +
        '👥 Misafir Sayısı: ' + adults + ' Yetişkin' + (childrenCount > 0 ? ', ' + childrenCount + ' Çocuk' : '') + '\\n' +
        (guestName ? '👤 İsim: ' + guestName + '\\n' : '') +
        (guestPhone ? '📞 Telefon: ' + guestPhone + '\\n' : '') +
        (specialNotes ? '📝 Özel Not: ' + specialNotes + '\\n' : '') +
        '\\n📌 Komisyonsuz doğrudan rezervasyon fiyat teklifi ve ön ödeme detaylarını öğrenebilir miyim?';

      textEn = 'Hello Villa Lux Group! I have selected dates on your availability calendar for ' + villaName + ' and would like to request a direct booking:\\n\\n' +
        '📅 Check-in: ' + formatDateDisplay(checkIn) + '\\n' +
        '📅 Check-out: ' + formatDateDisplay(checkOut) + '\\n' +
        '🌙 Stay Duration: ' + nights + ' Nights\\n' +
        '👥 Guests: ' + adults + ' Adults' + (childrenCount > 0 ? ', ' + childrenCount + ' Children' : '') + '\\n' +
        (guestName ? '👤 Name: ' + guestName + '\\n' : '') +
        (guestPhone ? '📞 Phone: ' + guestPhone + '\\n' : '') +
        (specialNotes ? '📝 Note: ' + specialNotes + '\\n' : '') +
        '\\n📌 Could you please provide the direct booking no-commission rate offer and deposit details?';
    } else {
      textTr = 'Merhaba Villa Lux Group! ' + villaName + ' için müsaitlik durumu, fiyat teklifi ve doğrudan rezervasyon olanakları hakkında bilgi almak istiyorum:\\n\\n' +
        '👥 Misafir Sayısı: ' + adults + ' Yetişkin' + (childrenCount > 0 ? ', ' + childrenCount + ' Çocuk' : '') + '\\n' +
        (guestName ? '👤 İsim: ' + guestName + '\\n' : '') +
        (guestPhone ? '📞 Telefon: ' + guestPhone + '\\n' : '') +
        (specialNotes ? '📝 Özel Not: ' + specialNotes + '\\n' : '') +
        '\\n📌 En uygun müsait tarihler ve komisyonsuz fiyat teklifi hakkında bilgi alabilir miyim?';

      textEn = 'Hello Villa Lux Group! I would like to inquire about availability, rates, and direct booking options for ' + villaName + ':\\n\\n' +
        '👥 Guests: ' + adults + ' Adults' + (childrenCount > 0 ? ', ' + childrenCount + ' Children' : '') + '\\n' +
        (guestName ? '👤 Name: ' + guestName + '\\n' : '') +
        (guestPhone ? '📞 Phone: ' + guestPhone + '\\n' : '') +
        (specialNotes ? '📝 Note: ' + specialNotes + '\\n' : '') +
        '\\n📌 Could you please provide information on available dates and best direct offers?';
    }

    const message = encodeURIComponent(language === 'tr' ? textTr : textEn);
    const phone = siteSettings.whatsappNumber || '905370197153';
    window.open(\`https://wa.me/\${phone}?text=\${message}\`, '_blank');
  };`;

const regex = /\/\/ WhatsApp reservation request generator[\s\S]*?window\.open\([^)]+\);\s*};/;
code = code.replace(regex, replacement);
fs.writeFileSync('src/components/booking/BookingSection.tsx', code, 'utf8');
