import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

let cachedLogoSrc: string | null = null;

async function getLogoDataUrl(): Promise<string> {
  if (cachedLogoSrc) return cachedLogoSrc;
  const logoBuffer = await readFile(join(process.cwd(), 'public', 'logo.png'));
  cachedLogoSrc = `data:image/png;base64,${logoBuffer.toString('base64')}`;
  return cachedLogoSrc;
}

export async function renderOgCard(params: {
  badge: string;
  title: string;
  subtitle: string;
  chips: string[];
}) {
  const logoSrc = await getLogoDataUrl();

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '56px 64px',
        backgroundColor: '#050505',
        backgroundImage:
          'radial-gradient(circle at 85% 18%, rgba(37, 99, 235, 0.28), transparent 46%), radial-gradient(circle at 14% 84%, rgba(16, 185, 129, 0.14), transparent 42%)',
        color: '#ffffff',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '18px',
              backgroundColor: '#142447',
              border: '1px solid rgba(255,255,255,0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} alt="" width={64} height={64} />
          </div>
          <div
            style={{ display: 'flex', fontSize: '30px', fontWeight: 900, letterSpacing: '-0.04em' }}
          >
            <span>LAUNCHED</span>
            <span style={{ color: '#2563eb' }}>.</span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 18px',
            borderRadius: '999px',
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            border: '1px solid rgba(52, 211, 153, 0.35)',
            color: '#34d399',
            fontSize: '18px',
            fontWeight: 700,
          }}
        >
          {params.badge}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '980px' }}>
        <div
          style={{
            display: 'flex',
            fontSize: '58px',
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
          }}
        >
          {params.title}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: '26px',
            lineHeight: 1.4,
            color: '#a1a1aa',
          }}
        >
          {params.subtitle}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
        {params.chips.map((chip) => (
          <div
            key={chip}
            style={{
              display: 'flex',
              padding: '10px 18px',
              borderRadius: '12px',
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: '#e4e4e7',
              fontSize: '18px',
              fontWeight: 600,
            }}
          >
            {chip}
          </div>
        ))}
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
