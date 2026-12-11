/**
 * Bir görseli yüklemeden önce tarayıcıda sıkıştırır/küçültür.
 * Büyük DSLR/telefon fotoğrafları (8-15 MB) yükleme süresini ciddi uzatır ve
 * site ziyaretçileri için sayfa açılışını yavaşlatır — bu yüzden yükleme
 * öncesi otomatik olarak makul bir boyuta indiriyoruz.
 */
export function compressImage(file: File, maxDimension = 2000, quality = 0.82): Promise<File> {
  return new Promise((resolve) => {
    // Görsel olmayan dosyalarda (ör. video) dokunma
    if (!file.type.startsWith('image/')) {
      resolve(file);
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width <= maxDimension && height <= maxDimension && file.size < 1_500_000) {
        // Zaten yeterince küçük, dokunmaya gerek yok
        resolve(file);
        return;
      }

      const scale = Math.min(1, maxDimension / Math.max(width, height));
      width = Math.round(width * scale);
      height = Math.round(height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const newName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
          resolve(new File([blob], newName, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file); // sıkıştırma başarısız olursa orijinal dosyayla devam et
    };

    img.src = objectUrl;
  });
}
