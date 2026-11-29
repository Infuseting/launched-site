import { Bricolage_Grotesque, DM_Sans } from 'next/font/google';

export const fontSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

export const fontDisplay = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
});

export const fontClassNames = `${fontSans.variable} ${fontDisplay.variable}`;
