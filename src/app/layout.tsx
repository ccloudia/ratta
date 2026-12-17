import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, Lora } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  // Load the optical-size axis: with auto optical sizing, headings then set
  // at the same width as in Figma (the default static instance is ~4% wider).
  axes: ["opsz"],
});

// Serif for the Write screen's headline and the text you write (Figma "Cut paper").
const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  style: ["normal", "italic"], // italic: the Write screen's "One mistake at a time." only
});

export const metadata: Metadata = {
  title: "Rätta",
  description: "Find the right (Swedish) words.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Browser extensions (e.g. Scribe) add attributes to <html> before React loads; ignore those here only.
      suppressHydrationWarning
      className={`${inter.variable} ${bricolage.variable} ${lora.variable} h-full antialiased`}
    >
      <head>
        {/* Before the first paint: whoever has started (STARTED_KEY) never sees the server's welcome page flash by (globals.css). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("ratta-started"))document.documentElement.dataset.started=""}catch{}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
