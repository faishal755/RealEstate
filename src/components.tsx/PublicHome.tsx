"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import {
  Building,
  Building2,
  CalendarCheck,
  CheckCircle,
  ChevronRight,
  Compass,
  Home,
  MapPin,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const POPULAR_CITIES = [
  "Mumbai",
  "Bengaluru",
  "Delhi NCR",
  "Hyderabad",
  "Pune",
  "Chennai",
];

const PROPERTY_TYPES = [
  { label: "All Types", value: "" },
  { label: "Apartment", value: "apartment" },
  { label: "Villa", value: "villa" },
  { label: "Plot", value: "plot" },
  { label: "Commercial", value: "commercial" },
];

export default function PublicHome() {
  const router = useRouter();
  const [listingType, setListingType] = useState<"sale" | "rent">("sale");
  const [city, setCity] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [freshCount, setFreshCount] = useState<number | null>(null);

  useEffect(() => {
    axios
      .get("/api/properties?limit=1")
      .then((res) => {
        if (typeof res.data?.freshCount === "number") {
          setFreshCount(res.data.freshCount);
        }
      })
      .catch((err) => console.error("Error fetching fresh count:", err));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (listingType) params.append("listingType", listingType);
    if (city.trim()) params.append("city", city.trim());
    if (propertyType) params.append("propertyType", propertyType);
    router.push(`/properties?${params.toString()}`);
  };

  const handleCityClick = (cityName: string) => {
    router.push(`/properties?city=${encodeURIComponent(cityName)}`);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">
      {/* HERO SECTION - RECREATED SAME AS ss.png */}
      <section className="pt-24 sm:pt-28 pb-10 sm:pb-14 px-3 sm:px-6 lg:px-8 max-w-[1400px] mx-auto w-full">
        <div className="relative w-full rounded-[28px] sm:rounded-[36px] overflow-hidden bg-[#0c1e17] min-h-[580px] lg:min-h-[640px] shadow-2xl flex flex-col justify-center border border-emerald-950/40">
          
          {/* Villa Background Image */}
          <div
            className="absolute inset-0 w-full h-full bg-no-repeat bg-right bg-cover pointer-events-none"
            style={{
              backgroundImage: "url('/back-cover.png')",
              backgroundSize: "cover",
              backgroundPosition: "right center",
            }}
          />

          {/* Smooth Dark Gradient Overlay for left readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0c1e17] via-[#0c1e17]/95 via-35% lg:via-[#0c1e17]/85 lg:via-48% to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c1e17] via-transparent to-transparent lg:hidden pointer-events-none" />

          {/* Foreground Hero Content */}
          <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 pt-10 pb-6 sm:pt-14 sm:pb-8 lg:py-16">
            <div className="max-w-xl">
              
              {/* Badge: SMARTER PROPERTY DISCOVERY */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/15 text-white/90 text-[11px] font-semibold tracking-[0.18em] uppercase mb-7 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-green-500" />
                <span>Smarter Property Discovery</span>
              </div>

              {/* Headline */}
              <h1
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="text-4xl sm:text-5xl lg:text-[62px] font-normal text-white leading-[1.08] tracking-tight mb-5"
              >
                A better way <br />
                to find your <br />
                <span className="italic font-light">next address.</span>
              </h1>

              {/* Subtitle */}
              <p className="text-white/70 text-xs sm:text-sm lg:text-[15px] leading-relaxed max-w-md mb-8">
                Search verified homes across India with live market data, clear
                insights, and AI recommendations built around your life
              </p>

              {/* SEARCH BOX: Location Pill */}
              <form
                onSubmit={handleSearch}
                className="bg-white rounded-full p-2 pl-5 sm:pl-6 shadow-2xl flex items-center justify-between gap-3 max-w-[490px] mb-4 border border-white/20"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 leading-none mb-0.5">
                      Location
                    </span>
                    <input
                      type="text"
                      placeholder="Search city or neighbourhood"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-green-500 hover:bg-green-700 text-white text-xs font-semibold flex items-center gap-2 transition shrink-0 shadow-md"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Find a home</span>
                </button>
              </form>

              {/* Popular Tags */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-white/50 mb-9">
                <span className="font-normal text-white/50">Popular:</span>
                {["Mumbai", "Bengaluru", "Delhi NCR", "Pune"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => handleCityClick(c)}
                    className="text-white/75 hover:text-white transition cursor-pointer font-medium"
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Action Buttons: Ask RealEstate AI | List your property */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/ai-hub"
                  className="px-6 py-3 rounded-full bg-white hover:bg-slate-100 text-slate-900 text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-lg transition"
                >
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Ask RealEstate AI</span>
                  <span className="text-slate-700">→</span>
                </Link>

                <Link
                  href="/properties/new"
                  className="px-6 py-3 rounded-full bg-green-500 hover:bg-green-700 text-white border border-white/15 text-xs sm:text-sm font-semibold flex items-center gap-2 backdrop-blur-md transition"
                >
                  <Building2 className="w-4 h-4 text-white/80 " />
                  <span>List your property</span>
                </Link>
              </div>

            </div>
          </div>

          {/* Interactive Play Button (clickable tour trigger) */}
          <div className="hidden lg:block absolute left-[56%] top-[38%] -translate-x-1/2 -translate-y-1/2 z-20">
            <Link
              href="/properties"
              title="Explore verified listings"
              className="w-16 h-16 rounded-full bg-transparent flex items-center justify-center transition hover:scale-105 active:scale-95"
            >
              <span className="sr-only">Explore properties</span>
            </Link>
          </div>

          {/* Interactive 'Fresh This Week' Badge (Clickable link to /properties?fresh=true) */}
          <div className="relative z-20 px-6 sm:px-10 pb-10 sm:pb-12 lg:static lg:p-0">
            <Link
              href="/properties?fresh=true"
              title="Explore homes listed fresh this week"
              className="lg:absolute lg:bottom-8 lg:right-10 lg:z-20 flex items-center justify-between sm:justify-start gap-3 sm:gap-3.5 w-full sm:w-fit sm:ml-auto bg-white/95 hover:bg-white backdrop-blur-md px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl shadow-2xl border border-white/60 text-slate-900 transition-all hover:scale-[1.02] lg:hover:scale-105 active:scale-95 group cursor-pointer"
            >
              <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors shrink-0">
                  <Home className="w-4 h-4" />
                </div>
                <div className="flex flex-col text-left min-w-0">
                  <span className="text-[10px] tracking-widest uppercase font-bold text-slate-400 group-hover:text-emerald-700 transition-colors truncate">
                    Fresh this week
                  </span>
                  <span
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    className="text-xs sm:text-sm lg:text-base font-bold text-slate-900 truncate"
                  >
                    {freshCount !== null
                      ? `${freshCount} new ${freshCount === 1 ? "home" : "homes"}`
                      : "Loading..."}
                  </span>
                </div>
              </div>
              <div className="text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all ml-0.5 shrink-0">
                <ChevronRight className="w-4 h-4" />
              </div>
            </Link>
          </div>

        </div>
      </section>

      {/* CORE HIGHLIGHTS / VALUE PROPOSITION */}
      <section className="py-16 px-6 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Why Choose  RealEstate?
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm mt-2">
            Built with modern architecture for seamless browsing, booking, and listing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">
              Verified Properties
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every listing comes with detailed specifications, possession status,
              and up to 4 high-resolution photos hosted on an ultra-fast CDN.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">
              Viewing Appointments
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Schedule in-person visits seamlessly as a guest or logged-in user.
              Choose between morning or afternoon slots with automated tracking.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">
              AI Smart Search
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Find user-uploaded properties matching your exact location, budget,
              and desired amenities with intelligent AI ranking.
            </p>
          </div>
        </div>
      </section>

      {/* CTA SECTION FOR SELLERS / OWNERS */}
      <section className="px-6 pb-20 max-w-7xl mx-auto w-full">
        <div className="rounded-3xl bg-gradient-to-r from-green-800 to-green-300 text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="max-w-xl space-y-3">
            <span className="px-3 py-1 rounded-full bg-white/10 text-white text-[11px] font-bold uppercase tracking-wider">
              For Property Owners
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to sell or rent your property?
            </h3>
            <p className="text-green-100 text-xs sm:text-sm leading-relaxed">
              List your apartment, villa, plot, or commercial space in minutes.
              Manage viewing requests and inquiries directly in your dashboard.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href="/properties/new"
              className="px-6 py-3 rounded-2xl bg-white text-slate-700 font-bold text-xs hover:bg-green-50 transition shadow-lg flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              Post Property Free
            </Link>
            <Link
              href="/properties"
              className="px-6 py-3 rounded-2xl bg-green-800 hover:bg-green-600 text-white font-bold text-xs border border-white/20 transition flex items-center justify-center gap-2"
            >
              <Compass className="w-4 h-4" />
              Browse Listings
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
