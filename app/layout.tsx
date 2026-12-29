import type { Metadata } from "next";
import { Manrope, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const title = "Find out exactly why your sales calls win or lose | CloserPrep";
const description =
  "Paste a sales call transcript. In 90 seconds, see a graded breakdown of what worked, what missed, and exactly what to try on your next call.";

export const metadata: Metadata = {
  metadataBase: new URL("https://closerprep.com"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "CloserPrep",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-page text-ink selection:bg-accent selection:text-white">
        {children}
      </body>
    </html>
  );
}
