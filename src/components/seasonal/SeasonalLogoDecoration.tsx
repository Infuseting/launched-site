'use client';

import Image from 'next/image';
import { useLogoSeason } from '@/hooks/useLogoSeason';
import styles from './seasonal.module.css';

/** The decoration uses the rocket's coordinate system without altering its original artwork. */
export default function SeasonalLogoDecoration() {
  const season = useLogoSeason();
  return season === 'normal' ? null : (
    <Image
      src={`/seasonal/${season}.svg`}
      alt=""
      width={512}
      height={512}
      className={styles.decoration}
    />
  );
}
