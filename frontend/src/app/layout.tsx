import type { Metadata, Viewport } from "next";
import { Newsreader, Inter, JetBrains_Mono, Google_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/nav/Navbar";
import Footer from "@/components/Footer";
import { navItems } from "@/lib/content";
import { getContent } from "@/lib/getContent";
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

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent();
  return { title: site.seoTitle || site.name, description: site.seoText || undefined };
}

// Light only: tells browsers not to apply their own dark theme or forced dark mode.
export const viewport: Viewport = {
  colorScheme: "only light",
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [theme, content] = await Promise.all([getTheme(), getContent()]);
  const { pages, contact } = navItems(content);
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
        <Navbar name={content.site.name} pages={pages} contact={contact} />
        <div className="flex-1">{children}</div>
        <Footer site={content.site} nav={contact ? [...pages, contact] : pages} />
      </body>
    </html>
  );
}
