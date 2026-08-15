const fs = require('fs');
let code = fs.readFileSync('src/components/booking/BookingSection.tsx', 'utf8');

code = code.replace(/📅/g, '\\uD83D\\uDCC5');
code = code.replace(/🌙/g, '\\uD83C\\uDF19');
code = code.replace(/👥/g, '\\uD83D\\uDC65');
code = code.replace(/👤/g, '\\uD83D\\uDC64');
code = code.replace(/📞/g, '\\uD83D\\uDCDE');
code = code.replace(/📝/g, '\\uD83D\\uDCDD');
code = code.replace(/📌/g, '\\uD83D\\uDCCC');

fs.writeFileSync('src/components/booking/BookingSection.tsx', code, 'utf8');
