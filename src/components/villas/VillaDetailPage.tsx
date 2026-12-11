import React, { useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

interface VillaDetailPageProps {
  children: React.ReactNode;
}

/**
 * /villa/:villaId adresine gelindiğinde, URL'deki id'ye karşılık gelen villayı
 * seçili villa yapar. Bu sayede aynı sayfa içeriği (Hero, VillasSection, SEOHead vb.)
 * o villaya özel başlık/açıklama ile, kendi URL'sinde görüntülenir — her villa
 * kendi anahtar kelimeleriyle Google'da ayrı ayrı indexlenebilir.
 * Portföyde tek villa varken bu, ana sayfayla aynı içeriği gösterir; ikinci bir
 * villa eklendiğinde otomatik olarak devreye girer.
 */
export const VillaDetailPage: React.FC<VillaDetailPageProps> = ({ children }) => {
  const { villaId } = useParams<{ villaId: string }>();
  const { villas, selectVillaById } = useApp();

  const villaExists = villas.some((v) => v.id === villaId);

  useEffect(() => {
    if (villaId && villaExists) {
      selectVillaById(villaId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [villaId, villaExists]);

  if (villaId && villas.length > 0 && !villaExists) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
