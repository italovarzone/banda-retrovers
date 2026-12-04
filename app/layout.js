import './globals.css'
import { Inter, Bebas_Neue } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })
const display = Bebas_Neue({ subsets: ['latin'], weight: '400', variable: '--font-display' })

export const metadata = {
  metadataBase: new URL('https://retrovers.com.br'),
  title: {
    default: 'Retrovers',
    template: '%s | Retrovers',
  },
  description: 'Rock nacional da Jovem Guarda aos anos 2000 — shows em formatos acústico e elétrico em Araras, Leme e região.',
  keywords: [
    'Retrovers', 'Banda Retrovers', 'banda', 'rock nacional', 'jovem guarda', 'anos 60', 'anos 70', 'anos 80', 'anos 90', 'anos 2000', 'cover', 'acústico', 'elétrico', 'Araras', 'Leme', 'SP', 'show ao vivo'
  ],
  authors: [
    { name: 'Ítalo Varzone' },
    { name: 'Davi Ligero' },
    { name: 'Matheus Frugis' },
    { name: 'Bruno Rosolem' }
  ],
  creator: 'Retrovers',
  publisher: 'Retrovers',
  category: 'music',
  alternates: {
    canonical: '/',
    languages: {
      'pt-BR': 'https://retrovers.com.br/',
      'x-default': 'https://retrovers.com.br/',
    },
  },
  openGraph: {
    type: 'website',
    url: 'https://retrovers.com.br/',
    title: 'Retrovers',
    siteName: 'Retrovers',
    description: 'Rock nacional da Jovem Guarda aos anos 2000 — acústico e elétrico.',
    images: [
      { url: '/logo.png', width: 1200, height: 630, alt: 'Retrovers' }
    ],
    locale: 'pt_BR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Retrovers',
    description: 'Rock nacional da Jovem Guarda aos anos 2000 — acústico e elétrico.',
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || undefined,
    other: {
      'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || undefined,
    },
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${display.variable}`}>
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css" crossOrigin="anonymous" referrerPolicy="no-referrer" />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  )
}
