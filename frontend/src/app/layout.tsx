import type { Metadata, Viewport } from "next";
import { Newsreader, Inter, JetBrains_Mono, Google_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/nav/Navbar";
import Footer from "@/components/Footer";
import { getTheme } from "@/lib/settings";
import { themeCss, themeHref } from "@/lib/theme";

const serif = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const sans = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const mono = JetBrains_Mono({
  variable: "--font-jb-mono",
  subsets: ["latin"],
});

// The site's face: Google Sans.
const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Misbah Uddin, International Relations researcher",
  description:
    "International Relations researcher at the University of Chittagong, working on global AI governance, AI policy and the geopolitics of artificial intelligence.",
};

// Light only: tells browsers not to apply their own dark theme or forced dark mode.
export const viewport: Viewport = {
  colorScheme: "only light",
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const theme = await getTheme();
  const fontsHref = themeHref(theme);

  return (
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable} ${mono.variable} ${googleSans.variable} h-full antialiased`}
    >
      <head>
        {fontsHref && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link rel="stylesheet" href={fontsHref} />
          </>
        )}
        <style dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
