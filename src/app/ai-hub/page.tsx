"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Nav from "@/components.tsx/Nav";
import Footer from "@/components.tsx/Footer";
import { formatINR } from "@/lib/formatPrice";
import {
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  CircleDashed,
  Filter,
  Flame,
  Home,
  MapPin,
  Maximize2,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
  X,
} from "lucide-react";

interface AISearchResult {
  _id: string;
  title: string;
  description: string;
  propertyType: "apartment" | "villa" | "plot" | "commercial";
  listingType: "sale" | "rent";
  bhk: number;
  bathrooms: number;
  price: number;
  areaSqFt: number;
  city: string;
  locality: string;
  address: string;
  possessionStatus: string;
  furnishing: string;
  amenities: string[];
  images: string[];
  owner?: {
    name?: string;
    email?: string;
    mobileNumber?: string;
  };
  matchScore: number;
  aiHighlights: string[];
}

const COMMON_AMENITIES = [
  "Swimming Pool",
  "Gymnasium",
  "Covered Parking",
  "24/7 Security",
  "Power Backup",
  "Club House",
  "Garden / Park",
  "Sea Facing",
  "Balcony / Terrace",
];

const SUGGESTED_PROMPTS = [
  "3 BHK luxury apartment in Mumbai under 2 Cr with swimming pool",
  "2 BHK furnished flat in Pune under 75 Lacs",
  "Spacious villa in Bengaluru with garden and gym",
  "Sea facing ready to move apartment in Mumbai",
];

export default function AIHubPage() {
  // Search Query & Filters
  const [query, setQuery] = useState("3 BHK apartment in Mumbai with gym and pool");
  const [city, setCity] = useState("all");
  const [bhk, setBhk] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const [listingType, setListingType] = useState("all");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Results & States
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AISearchResult[]>([]);
  const [parsedIntent, setParsedIntent] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/ai-hub/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          city: city !== "all" ? city : undefined,
          bhk: bhk !== "all" ? Number(bhk) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          propertyType: propertyType !== "all" ? propertyType : undefined,
          listingType: listingType !== "all" ? listingType : undefined,
          amenities: selectedAmenities,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to search properties");
      }

      setResults(data.rankedResults || []);
      setParsedIntent(data.parsedIntent || null);
    } catch (err: any) {
      setErrorMsg(err.message || "Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const selectPrompt = (promptText: string) => {
    setQuery(promptText);
    // Execute search with selected prompt
    setTimeout(() => {
      fetch("/api/ai-hub/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: promptText }),
      })
        .then((res) => res.json())
        .then((data) => {
          setResults(data.rankedResults || []);
          setParsedIntent(data.parsedIntent || null);
        })
        .catch(() => {});
    }, 50);
  };

  // Perform initial search on mount
  useEffect(() => {
    handleSearch();
  }, []);

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">
      <Nav />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 w-full pt-28 pb-16">
        {/* HERO AI SEARCH SECTION */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-950 via-green-800 to-slate-900 text-white p-6 sm:p-10 shadow-2xl mb-8">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-80 h-80 rounded-full bg-green-500/10 blur-3xl pointer-events-none" />

          <div className="max-w-3xl relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-green-500/20 border border-green-400/30 text-green-300 text-xs font-bold tracking-wide mb-3">
              <Sparkles className="w-4 h-4 text-green-400" />
              <span>AI Property Search & Smart Matching</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Search User-Uploaded Properties With AI
            </h1>
            <p className="text-xs sm:text-sm text-green-100/80 mt-2 leading-relaxed">
              Describe your dream home in your own words. Our AI scans real, verified properties uploaded by owners on our platform, matching your desired location, budget, and specialities.
            </p>
          </div>

          {/* MAIN AI PROMPT INPUT */}
          <form onSubmit={handleSearch} className="mt-8 space-y-4 relative z-10">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white focus-within:bg-white focus-within:text-slate-900 transition-all shadow-inner">
                <Search className="w-5 h-5 text-green-300 shrink-0" />
                <input
                  type="text"
                  placeholder="e.g. 3 BHK furnished villa in Mumbai with swimming pool and gym under 2 Cr"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-transparent outline-none text-xs sm:text-sm font-medium placeholder:text-slate-300 focus:placeholder:text-slate-400"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="p-1 hover:text-slate-500 rounded-full text-slate-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className={`px-4 py-3.5 rounded-2xl font-bold text-xs flex items-center gap-2 border transition ${
                    showFilters
                      ? "bg-white text-slate-900 border-white shadow-md"
                      : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span className="hidden sm:inline">Filters</span>
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3.5 rounded-2xl bg-green-600 hover:bg-green-500 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-lg shadow-green-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60 shrink-0"
                >
                  {loading ? (
                    <>
                      <CircleDashed className="w-4 h-4 animate-spin" />
                      <span>Matching...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Find Matches</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* SUGGESTION PROMPTS */}
            <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-green-200/70 text-[11px] font-semibold">Try asking:</span>
              {SUGGESTED_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectPrompt(prompt)}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 text-[11px] transition text-left"
                >
                  &quot;{prompt}&quot;
                </button>
              ))}
            </div>

            {/* EXPANDABLE QUICK FILTERS */}
            {showFilters && (
              <div className="mt-4 p-5 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-white/15 text-slate-200 space-y-4 animate-in fade-in duration-200">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">City</label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none"
                    >
                      <option value="all">All Cities</option>
                      <option value="Mumbai">Mumbai</option>
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Pune">Pune</option>
                      <option value="Delhi NCR">Delhi NCR</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Chennai">Chennai</option>
                      <option value="Goa">Goa</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">BHK</label>
                    <select
                      value={bhk}
                      onChange={(e) => setBhk(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none"
                    >
                      <option value="all">Any BHK</option>
                      <option value="1">1 BHK</option>
                      <option value="2">2 BHK</option>
                      <option value="3">3 BHK</option>
                      <option value="4">4+ BHK</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Property Type</label>
                    <select
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none"
                    >
                      <option value="all">All Types</option>
                      <option value="apartment">Apartment</option>
                      <option value="villa">Villa</option>
                      <option value="plot">Plot</option>
                      <option value="commercial">Commercial</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Listing Type</label>
                    <select
                      value={listingType}
                      onChange={(e) => setListingType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none"
                    >
                      <option value="all">Sale & Rent</option>
                      <option value="sale">For Sale</option>
                      <option value="rent">For Rent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">Max Budget (INR)</label>
                    <input
                      type="number"
                      placeholder="e.g. 15000000"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs outline-none placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {/* SPECIALITY / AMENITY PILLS */}
                <div>
                  <span className="block text-[11px] font-bold text-slate-300 mb-2">
                    Specialities & Desired Amenities
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_AMENITIES.map((item) => {
                      const active = selectedAmenities.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleAmenity(item)}
                          className={`px-3 py-1 rounded-xl text-xs font-medium border transition ${
                            active
                              ? "bg-green-600 border-green-500 text-white"
                              : "bg-slate-800/80 border-slate-700 text-slate-300 hover:border-slate-500"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* AI PARSED INTENT INDICATOR */}
        {parsedIntent && (
          <div className="mb-6 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-green-600" />
                AI Query Analysis:
              </span>
              <div className="flex flex-wrap items-center gap-1.5 text-slate-600">
                {parsedIntent.city && (
                  <span className="px-2 py-0.5 rounded-md bg-green-50 text-green-700 border border-green-200 font-semibold">
                    📍 {parsedIntent.city}
                  </span>
                )}
                {parsedIntent.bhk && (
                  <span className="px-2 py-0.5 rounded-md bg-green-50 text-green-700 border border-green-200 font-semibold">
                    🛏️ {parsedIntent.bhk} BHK
                  </span>
                )}
                {parsedIntent.maxPrice && (
                  <span className="px-2 py-0.5 rounded-md bg-green-50 text-green-700 border border-green-200 font-semibold">
                    💰 Max {formatINR(parsedIntent.maxPrice)}
                  </span>
                )}
                {parsedIntent.propertyType && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-semibold capitalize">
                    🏢 {parsedIntent.propertyType}
                  </span>
                )}
                {parsedIntent.amenities && parsedIntent.amenities.length > 0 && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                    ✨ {parsedIntent.amenities.join(", ")}
                  </span>
                )}
              </div>
            </div>

            <span className="text-slate-400 font-medium">
              Found <b>{results.length}</b> verified user-uploaded listings
            </span>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {errorMsg}
          </div>
        )}

        {/* RESULTS SECTION */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Flame className="w-5 h-5 text-green-600" />
              AI Match Results ({results.length})
            </h2>
            <span className="text-xs text-slate-500">
              Ranked from highest to lowest compatibility
            </span>
          </div>

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center bg-white rounded-3xl border border-slate-200">
              <CircleDashed className="w-10 h-10 animate-spin text-green-600 mb-3" />
              <p className="text-xs sm:text-sm text-slate-600 font-semibold">
                Scanning user-uploaded properties & calculating match scores...
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">No properties matched</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Try broadening your criteria, selecting a different city, or removing price restrictions.
              </p>
              <button
                onClick={() => {
                  setQuery("");
                  setCity("all");
                  setBhk("all");
                  setMaxPrice("");
                  setPropertyType("all");
                  setSelectedAmenities([]);
                  handleSearch();
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-green-600 text-white font-bold text-xs"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((property) => {
                const coverImage =
                  property.images && property.images.length > 0
                    ? property.images[0]
                    : "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80";

                return (
                  <div
                    key={property._id}
                    className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      {/* Property Image & Match Badge */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                        <img
                          src={coverImage}
                          alt={property.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />

                        {/* Top Left: Listing Type & Property Type */}
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white shadow-sm ${
                              property.listingType === "sale" ? "bg-green-600" : "bg-emerald-600"
                            }`}
                          >
                            {property.listingType === "sale" ? "For Sale" : "For Rent"}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize bg-slate-900/80 backdrop-blur-md text-white">
                            {property.propertyType}
                          </span>
                        </div>

                        {/* Top Right: AI Match Score */}
                        <div className="absolute top-3 right-3 z-10">
                          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/90 backdrop-blur-md text-white font-extrabold text-xs shadow-lg">
                            <Flame className="w-3.5 h-3.5" />
                            <span>{property.matchScore}% Match</span>
                          </div>
                        </div>

                        {/* Bottom Bar: Furnishing */}
                        {property.furnishing && (
                          <div className="absolute bottom-3 left-3 px-2 py-1 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-medium capitalize">
                            {property.furnishing}
                          </div>
                        )}
                      </div>

                      {/* Content Section */}
                      <div className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xl font-black text-slate-900">
                              {formatINR(property.price, property.listingType)}
                            </p>
                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>
                                {property.locality}, {property.city}
                              </span>
                            </p>
                          </div>
                        </div>

                        <h3 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-green-600 transition">
                          {property.title}
                        </h3>

                        {/* Key Specs */}
                        <div className="flex items-center gap-4 text-xs text-slate-600 pt-1 border-t border-slate-100">
                          {property.bhk > 0 && (
                            <span className="flex items-center gap-1 font-semibold">
                              <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                              {property.bhk} BHK
                            </span>
                          )}
                          {property.bathrooms > 0 && (
                            <span className="flex items-center gap-1 font-semibold">
                              <Bath className="w-3.5 h-3.5 text-slate-400" />
                              {property.bathrooms} Baths
                            </span>
                          )}
                          {property.areaSqFt > 0 && (
                            <span className="flex items-center gap-1 font-semibold">
                              <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                              {property.areaSqFt} sq.ft
                            </span>
                          )}
                        </div>

                        {/* AI Match Reasons / Highlights */}
                        {property.aiHighlights && property.aiHighlights.length > 0 && (
                          <div className="pt-2 border-t border-slate-100 space-y-1.5">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-green-700 flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-green-600" />
                              Why this property matches:
                            </span>
                            {property.aiHighlights.map((hl, hIdx) => (
                              <p
                                key={hIdx}
                                className="text-xs text-slate-600 flex items-start gap-1.5 leading-tight"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0 mt-0.5" />
                                <span>{hl}</span>
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom Action Footer */}
                    <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-slate-100 gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span className="truncate max-w-[120px]">
                          {property.owner?.name || "Verified Seller"}
                        </span>
                      </div>

                      <Link
                        href={`/properties/${property._id}`}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-green-600 text-white font-bold text-xs transition flex items-center gap-1.5"
                      >
                        <span>View Property</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
