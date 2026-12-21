import type {Metadata} from 'next';
import {Plus_Jakarta_Sans, Inter, JetBrains_Mono} from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-jakarta',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: 'EduPassport — Curriculum Interoperability for Teachers',
  description:
    'AI curriculum interoperability assistant for school teachers to map transferring students across school boards, verify concrete learning evidence, and approve bridge diagnostic plans.',
  openGraph: {
    title: 'EduPassport — Curriculum Interoperability for Teachers',
    description:
      'Analyze source and destination board syllabi alongside student report cards or notebooks with safety-by-design verification flags and teacher-approved bridge plans.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EduPassport — Curriculum Interoperability for Teachers',
    description:
      'AI curriculum interoperability assistant for school teachers.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className={`${inter.className} bg-[#F6F7F4] text-[#0F1D16] antialiased selection:bg-[#14532D]/15 selection:text-[#14532D]`}
      >
        {children}
      </body>
    </html>
  );
}
