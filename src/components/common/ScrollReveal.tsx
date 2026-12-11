import React from 'react';
import { motion } from 'motion/react';

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  direction?: 'up' | 'left' | 'right' | 'none';
}

/**
 * Bir elemanı, kullanıcı ona doğru kaydırdıkça yumuşakça belirtir (fade + kayma).
 * Sadece bir kez oynar (tekrar yukarı kaydırınca kaybolup tekrar oynamaz) — dikkat
 * dağıtmadan, şık bir "scroll efekti" verir.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  className = '',
  direction = 'up',
}) => {
  const initial =
    direction === 'up'
      ? { opacity: 0, y: 36 }
      : direction === 'left'
      ? { opacity: 0, x: -36 }
      : direction === 'right'
      ? { opacity: 0, x: 36 }
      : { opacity: 0 };

  return (
    <motion.div
      className={className}
      initial={initial}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};
