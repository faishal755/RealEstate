import React from "react";
import Link from "next/link";
import Nav from "@/components.tsx/Nav";
import Footer from "@/components.tsx/Footer";
import {
  Award,
  Building,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Layers,
  MapPin,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

export const metadata = {
  title: "About Us | Sapphire IQ RealEstate",
  description:
    "Learn about Sapphire IQ RealEstate, India's modern real estate platform connecting home seekers directly with verified property owners.",
};

const STATS = [
  { label: "Verified Listings", value: "500+" },
  { label: "Major Indian Cities", value: "15+" },
  { label: "Direct In-Person Visits", value: "1,200+" },
  { label: "Owner Confirmation Rate", value: "99.4%" },
];

const CORE_VALUES = [
  {
    icon: ShieldCheck,
    title: "100% Verified Listings",
    description:
      "Every property listed on Sapphire IQ RealEstate undergoes verification to ensure genuine pricing, accurate specs, and direct owner contacts.",
  },
  {
    icon: CalendarCheck,
    title: "Direct In-Person Appointments",
    description:
      "Skip middleman friction. Schedule private, 1-on-1 property viewings directly with homeowners at morning or evening convenience.",
  },
  {
    icon: Compass,
    title: "Geospatial Accuracy",
    description:
      "Interactive OpenStreetMap & Leaflet geolocation provides precise locality context, distance calculation, and instant directions.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Intelligence",
    description:
      "Our AI Property Hub scours live market databases to rank listings against your exact configuration, budget, and neighborhood preferences.",
  },
];

export default function AboutPage() {
  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">
      <Nav />

      <main className="flex-1 pt-28 pb-20">
        {/* HERO SECTION */}
        <section className="relative px-4 sm:px-6 max-w-5xl mx-auto text-center pt-8 pb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-green-100 border border-green-200 text-green-800 text-xs font-semibold mb-6">
            <Building2 className="w-3.5 h-3.5" />
            <span>About Sapphire IQ RealEstate</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Redefining How India Finds &amp; Visits{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-700 to-emerald-500">
              Dream Homes
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Sapphire IQ RealEstate was conceived to solve the disconnect in traditional
            property portals. By fusing modern full-stack engineering, interactive Leaflet
            mapping, and direct appointment scheduling, we give seekers and sellers total
            transparency.
          </p>

          {/* STATS STRIP */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {STATS.map((s, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm"
              >
                <p className="text-2xl sm:text-3xl font-black text-green-700">
                  {s.value}
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* MISSION & VISION */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 my-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm">
            <div className="space-y-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-green-700 bg-green-50 px-3 py-1 rounded-full">
                Our Mission
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
                Transparent property discovery with zero unnecessary broker hassle.
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Whether you are searching for a high-rise 2 BHK apartment in Mumbai, an
                independent villa in Bengaluru, or an investment plot in Pune, we believe
                the process should be effortless, secure, and data-driven.
              </p>
              <ul className="space-y-2.5 pt-2 text-xs font-medium text-slate-700">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Instant guest and authenticated viewing appointments</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>High-resolution CDN image galleries (up to 4 HD photos)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Geospatial mapping with interactive device distance calculations</span>
                </li>
              </ul>
            </div>

            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-900 shadow-lg border border-slate-100">
              <img
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1000&q=80"
                alt="Modern Real Estate"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Built for India
                </span>
                <p className="text-sm font-semibold mt-1">
                  Verified urban spaces across Delhi NCR, Mumbai, Bengaluru &amp; beyond.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CORE VALUES */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 my-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Why Choose Sapphire IQ RealEstate
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Engineered with modern standards to make your real estate journey transparent.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {CORE_VALUES.map((val, idx) => {
              const Icon = val.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-green-50 text-green-700 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-2">
                      {val.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {val.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA STRIP */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 mt-16">
          <div className="rounded-3xl bg-gradient-to-r from-green-900 via-green-800 to-emerald-900 text-white p-8 sm:p-12 text-center shadow-xl relative overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Ready to Find Your Next Home?
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-slate-200">
                Browse through verified residential listings, book in-person visits, or list
                your own property in minutes.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/properties"
                  className="px-6 py-3 rounded-2xl bg-white text-green-900 font-bold text-xs shadow-md hover:bg-slate-100 transition flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  Explore Properties
                </Link>
                <Link
                  href="/properties/new"
                  className="px-6 py-3 rounded-2xl bg-green-700 hover:bg-green-600 text-white font-bold text-xs transition flex items-center justify-center gap-2 border border-green-500"
                >
                  <PlusCircle className="w-4 h-4" />
                  List Your Property
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
