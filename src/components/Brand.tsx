'use client';

import Image from 'next/image';
import SeasonalLogoDecoration from '@/components/seasonal/SeasonalLogoDecoration';
import { SeasonalBurstLayer } from '@/components/seasonal/SeasonalAccents';
import { useLogoSeason } from '@/hooks/useLogoSeason';
import { useSeasonalBurst } from '@/hooks/useSeasonalBurst';
import styles from '@/components/seasonal/seasonal.module.css';

export default function Brand() {
  const season = useLogoSeason();
  const { bursts, trigger } = useSeasonalBurst(season);

  return (
    <span
      onClick={() => trigger('valentine', 'brand', 3)}
      className="relative inline-flex items-center gap-2.5"
    >
      <span className={styles.brandIcon}>
        <Image
          src="/logo-small.png"
          alt=""
          width={30}
          height={30}
          className="size-7 shrink-0 rounded-md"
        />
        <SeasonalLogoDecoration />
        <SeasonalBurstLayer bursts={bursts} />
      </span>
      <span className="font-display font-extrabold tracking-tight">LAUNCHED</span>
    </span>
  );
}
