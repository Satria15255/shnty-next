import type { Metadata } from "next";
import {
  Bodoni_Moda,
  DM_Sans,
  Montserrat,
  Ysabeau_Office,
} from "next/font/google";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SiteChrome from "@/components/SiteChrome";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const dm = DM_Sans({ variable: "--font-dm", subsets: ["latin"] });
const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"] });
const ysa = Ysabeau_Office({ variable: "--font-ysa", subsets: ["latin"] });
const mont = Montserrat({ variable: "--font-mont", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SHNTY",
  description:
    "Redefining everyday essentials through effortless style and individuality.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${dm.variable} ${bodoni.variable} ${ysa.variable} ${mont.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <SmoothScroll />
        <Suspense fallback={null}>
          <SiteChrome>
            <Suspense fallback={<div className="h-24 bg-[#0c0c0c]" />}>
              <Header />
            </Suspense>
          </SiteChrome>
        </Suspense>
        <div className="flex-1 py-6">{children}</div>
        <Suspense fallback={null}>
          <SiteChrome>
            <Footer />
          </SiteChrome>
        </Suspense>
      </body>
    </html>
  );
}
