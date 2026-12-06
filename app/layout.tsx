import type { Metadata } from 'next';
import { Noto_Sans_Georgian } from 'next/font/google';
import './globals.css';

const notoGeorgian = Noto_Sans_Georgian({
  subsets: ['georgian', 'latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'AutoSpec Intelligence — ავტომობილის AI აუდიტი',
  description: 'ავტომობილის ტექნიკური, საბაზრო და ფინანსური შეფასება ყიდვამდე',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ka" className="dark">
      <body className={`${notoGeorgian.className} bg-[#09090b] text-zinc-100 antialiased`}>
        {children}
      </body>
    </html>
  );
}
