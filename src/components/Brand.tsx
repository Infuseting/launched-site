'use client';

import Image from 'next/image';
import SeasonalLogoDecoration from '@/components/seasonal/SeasonalLogoDecoration';
import styles from '@/components/seasonal/seasonal.module.css';

export default function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={styles.brandIcon}>
        <Image
          src="/logo-small.png"
          alt=""
          width={30}
          height={30}
          className="size-7 shrink-0 rounded-md"
        />
        <SeasonalLogoDecoration />
      </span>
      <span className="font-display font-extrabold tracking-tight">LAUNCHED</span>
    </span>
  );
}
