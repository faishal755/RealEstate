"use client";
import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Nav from "@/components.tsx/Nav";
import Footer from "@/components.tsx/Footer";
import PropertyCard from "@/components.tsx/PropertyCard";
import axios from "axios";
import {
  ArrowUpDown,
  Building,
  CircleDashed,
  Filter,
  Home,
  IndianRupee,
  MapPin,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";

function PropertiesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Filter States
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [listingType, setListingType] = useState(searchParams.get("listingType") || "");
  const [propertyType, setPropertyType] = useState(searchParams.get("propertyType") || "");
  const [bhk, setBhk] = useState(searchParams.get("bhk") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [fresh, setFresh] = useState(searchParams.get("fresh") === "true");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (city) params.set("city", city);
      if (listingType) params.set("listingType", listingType);
      if (propertyType) params.set("propertyType", propertyType);
      if (bhk) params.set("bhk", bhk);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (sort) params.set("sort", sort);
      if (searchParams.get("fresh") === "true") params.set("fresh", "true");

      const { data } = await axios.get(`/api/properties?${params.toString()}`);
      setProperties(data.properties || []);
      setTotalCount(data.pagination?.total || 0);
    } catch (error) {
      console.error("Failed to load properties:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFresh(searchParams.get("fresh") === "true");
    setSearch(searchParams.get("search") || "");
    setCity(searchParams.get("city") || "");
    setListingType(searchParams.get("listingType") || "");
    setPropertyType(searchParams.get("propertyType") || "");
    setBhk(searchParams.get("bhk") || "");
    setMinPrice(searchParams.get("minPrice") || "");
    setMaxPrice(searchParams.get("maxPrice") || "");
    setSort(searchParams.get("sort") || "newest");
    fetchProperties();
  }, [searchParams]);

  const handleApplyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (city.trim()) params.set("city", city.trim());
    if (listingType) params.set("listingType", listingType);
    if (propertyType) params.set("propertyType", propertyType);
    if (bhk) params.set("bhk", bhk);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort) params.set("sort", sort);
    if (fresh) params.set("fresh", "true");

    router.push(`/properties?${params.toString()}`);
    setMobileFilterOpen(false);
  };

  const handleResetFilters = () => {
    setSearch("");
    setCity("");
    setListingType("");
    setPropertyType("");
    setBhk("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setFresh(false);
    router.push("/properties");
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
        {/* Header Title */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Properties for Sale & Rent
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Explore verified residential and commercial listings across India
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Sort Selector */}
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setTimeout(() => handleApplyFilters(), 50);
                }}
                className="bg-transparent outline-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl bg-green-600 text-white text-xs font-bold shadow-sm"
            >
              <Filter className="w-3.5 h-3.5" />
              Filters
            </button>
          </div>
        </div>

        {/* Layout Grid: Sidebar Filters + Property Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* DESKTOP FILTER SIDEBAR */}
          <aside className="hidden lg:block lg:col-span-1 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm h-fit sticky top-28">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <SlidersHorizontal className="w-4 h-4 text-green-600" />
                <span>Filters</span>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-slate-400 hover:text-green-600 transition flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Reset
              </button>
            </div>

            <form onSubmit={handleApplyFilters} className="space-y-4">
              {/* City Input */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  City / Location
                </label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus-within:bg-white focus-within:border-green-500">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="e.g. Mumbai, Bengaluru"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-transparent outline-none text-xs text-slate-800"
                  />
                </div>
              </div>

              {/* Listing Type */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Looking To
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: "All", val: "" },
                    { label: "Buy", val: "sale" },
                    { label: "Rent", val: "rent" },
                  ].map((t) => (
                    <button
                      key={t.val}
                      type="button"
                      onClick={() => setListingType(t.val)}
                      className={`py-1.5 rounded-lg text-xs font-semibold border transition ${
                        listingType === t.val
                          ? "bg-green-600 text-white border-green-600"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Property Type */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 font-medium outline-none focus:border-green-500 cursor-pointer"
                >
                  <option value="">All Types</option>
                  <option value="apartment">Apartment</option>
                  <option value="villa">Independent Villa</option>
                  <option value="plot">Plot / Land</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>

              {/* BHK Selection */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Bedrooms (BHK)
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {[
                    { label: "All", val: "" },
                    { label: "1", val: "1" },
                    { label: "2", val: "2" },
                    { label: "3", val: "3" },
                    { label: "4+", val: "4" },
                  ].map((b) => (
                    <button
                      key={b.val}
                      type="button"
                      onClick={() => setBhk(b.val)}
                      className={`py-1.5 rounded-lg text-xs font-semibold border transition ${
                        bhk === b.val
                          ? "bg-green-600 text-white border-green-600"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Price Range (₹)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min Price"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 outline-none focus:border-green-500"
                  />
                  <input
                    type="number"
                    placeholder="Max Price"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 outline-none focus:border-green-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow-md shadow-green-500/20 transition"
              >
                Apply Filters
              </button>
            </form>
          </aside>

          {/* PROPERTY CARDS GRID */}
          <main className="lg:col-span-3">
            {/* Active Fresh Filter Banner */}
            {fresh && (
              <div className="mb-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-emerald-950 shadow-sm animate-fade-in">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-sm font-bold shadow-md shadow-emerald-600/20 shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-emerald-950 flex items-center gap-2">
                      <span>Fresh This Week</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-200/60 text-emerald-800">
                        Past 7 Days
                      </span>
                    </h4>
                    <p className="text-[11px] sm:text-xs text-emerald-700 mt-0.5">
                      Showing {properties.length} newly listed {properties.length === 1 ? "home" : "homes"} added this week, sorted by newest first.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFresh(false);
                    const params = new URLSearchParams(searchParams.toString());
                    params.delete("fresh");
                    router.push(`/properties?${params.toString()}`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-100 text-emerald-800 text-xs font-semibold border border-emerald-200 transition shrink-0 flex items-center gap-1 shadow-sm"
                >
                  <X className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Clear Filter</span>
                </button>
              </div>
            )}

            {/* Results Counter */}
            <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
              <span>
                Showing <b className="text-slate-900">{properties.length}</b> of{" "}
                <b className="text-slate-900">{totalCount}</b> properties
              </span>
            </div>

            {loading ? (
              <div className="py-24 flex flex-col items-center justify-center">
                <CircleDashed className="w-8 h-8 animate-spin text-green-600 mb-3" />
                <p className="text-xs text-slate-500 font-medium">
                  Loading verified properties...
                </p>
              </div>
            ) : properties.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center mx-auto mb-4">
                  <Home className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  No properties found
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  We couldn't find any listings matching your active filters. Try
                  adjusting your budget or clearing filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="mt-5 px-5 py-2 rounded-xl bg-green-600 text-white text-xs font-semibold hover:bg-green-700 transition"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {properties.map((property) => (
                  <PropertyCard key={property._id} property={property} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* MOBILE FILTER MODAL */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl z-10 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-bold text-slate-900">Filter Properties</h3>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  City
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  <option value="">All Types</option>
                  <option value="apartment">Apartment</option>
                  <option value="villa">Villa</option>
                  <option value="plot">Plot</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyFilters()}
                  className="flex-1 py-2.5 rounded-xl bg-green-600 text-white text-xs font-bold"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <>
      <Nav />
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <CircleDashed className="w-8 h-8 animate-spin text-green-600" />
          </div>
        }
      >
        <PropertiesContent />
      </Suspense>
      <Footer />
    </>
  );
}
