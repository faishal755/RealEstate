import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ReduxProvider from "@/redux/ReduxProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "RealEstate - Verified Properties in India",
    template: "%s |RealEstate",
  },
  description:
    "Discover verified apartments, villas, plots, and commercial spaces across Mumbai, Bengaluru, Delhi NCR and major Indian cities. Schedule direct viewing appointments with property owners.",
  keywords: [
    "real estate india",
    "properties for sale",
    "apartments for rent",
    "buy villa",
    "mumbai real estate",
    "bangalore flats",
    "property viewing appointment",
  ],
  authors: [{ name: "Faishal Raj Sheikh" }],
  creator: "Student Project",
  metadataBase: new URL(
    process.env.NEXTAUTH_URL || "https://realestate.vercel.app"
  ),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    title: " RealEstate - Verified Properties in India",
    description:
      "Browse verified listings with up to 4 HD photos, 99acres-style filters, and book viewing appointments directly with owners.",
    siteName: "RealEstate",
  },
  twitter: {
    card: "summary_large_image",
    title: "RealEstate",
    description: "Verified properties for sale and rent across India.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-800">
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
