"use client";
import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import Nav from "@/components.tsx/Nav";
import Footer from "@/components.tsx/Footer";
import PlatformFeeCard from "@/components.tsx/PlatformFeeCard";
import { formatINR } from "@/lib/formatPrice";
import axios from "axios";
import {
  Bath,
  BedDouble,
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  CircleDashed,
  Clock,
  Compass,
  Edit,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";

// Dynamically import Leaflet PropertyMap to prevent SSR window issues
const PropertyMap = dynamic(() => import("@/components.tsx/PropertyMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] bg-slate-100 rounded-3xl animate-pulse flex flex-col items-center justify-center text-slate-400 text-xs font-semibold gap-2 border border-slate-200">
      <CircleDashed className="w-6 h-6 animate-spin text-green-600" />
      <span>Loading interactive Leaflet map...</span>
    </div>
  ),
});

const TIME_SLOTS = [
  { label: "Morning Slot (10:00 AM - 01:00 PM)", value: "10:00 AM - 01:00 PM" },
  { label: "Afternoon / Evening (02:00 PM - 06:00 PM)", value: "02:00 PM - 06:00 PM" },
];

function PropertyDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();

  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  // Schedule a Viewing Form States (Matches screenshot map.png)
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("10:00 AM - 01:00 PM");
  const [notes, setNotes] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [minDateString, setMinDateString] = useState("");

  // Set tomorrow as min visit date
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setMinDateString(tomorrow.toISOString().split("T")[0]);
  }, []);

  // Autofill user details if logged in
  useEffect(() => {
    if (session?.user) {
      if (session.user.name && !fullName) setFullName(session.user.name);
      if (session.user.email && !email) setEmail(session.user.email);
    }
  }, [session]);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`/api/properties/${params.id}`);
        setProperty(data.property);
      } catch (err: any) {
        setErrorMsg(err.response?.data?.message || "Property not found");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchProperty();
    }
  }, [params.id]);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this property listing?")) return;
    setDeleting(true);
    try {
      await axios.delete(`/api/properties/${params.id}`);
      router.push("/properties");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete property");
      setDeleting(false);
    }
  };

  // Handle Viewing Booking (Supports both logged-in and guest users)
  const handleScheduleVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError("");

    if (!visitDate) {
      setBookingError("Please select your preferred visit date.");
      return;
    }

    if (!session?.user && (!fullName.trim() || !email.trim() || !phone.trim())) {
      setBookingError("Please provide your name, email, and mobile number to book.");
      return;
    }

    setSubmittingBooking(true);

    try {
      await axios.post("/api/appointments", {
        propertyId: params.id,
        guestName: fullName.trim() || session?.user?.name,
        guestEmail: email.trim() || session?.user?.email,
        guestPhone: phone.trim(),
        phone: phone.trim(),
        visitDate,
        timeSlot,
        notes: notes.trim(),
      });

      setBookingSuccess(true);
    } catch (err: any) {
      setBookingError(
        err.response?.data?.message || "Failed to schedule viewing appointment."
      );
    } finally {
      setSubmittingBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-slate-50 flex flex-col">
        <Nav />
        <div className="flex-1 flex items-center justify-center">
          <CircleDashed className="w-8 h-8 animate-spin text-green-600" />
        </div>
        <Footer />
      </div>
    );
  }

  if (errorMsg || !property) {
    return (
      <div className="w-full min-h-screen bg-slate-50 flex flex-col">
        <Nav />
        <div className="flex-1 max-w-xl mx-auto px-6 flex flex-col items-center justify-center text-center">
          <Building2 className="w-12 h-12 text-slate-300 mb-3" />
          <h2 className="text-xl font-bold text-slate-900">Property Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">{errorMsg}</p>
          <button
            onClick={() => router.push("/properties")}
            className="mt-5 px-5 py-2 rounded-xl bg-green-600 text-white text-xs font-bold"
          >
            Browse Other Listings
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const isOwner =
    session?.user?.id &&
    property.owner &&
    (property.owner._id === session.user.id ||
      property.owner === session.user.id ||
      (session.user as any).role === "admin");

  const images =
    property.images && property.images.length > 0
      ? property.images
      : ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80"];

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">
      <Nav />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 w-full pt-28 pb-16">
        {/* TOP BAR: BREADCRUMB & OWNER ACTIONS */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <button
              onClick={() => router.push("/properties")}
              className="hover:text-green-600 font-medium"
            >
              Properties
            </button>
            <span>/</span>
            <span className="capitalize">{property.city}</span>
            <span>/</span>
            <span className="text-slate-800 font-semibold truncate max-w-xs">
              {property.title}
            </span>
          </div>

          {/* Owner Action Buttons (Exercise requirement: user can edit/delete own listing) */}
          {isOwner && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {deleting ? "Deleting..." : "Delete Listing"}
              </button>
            </div>
          )}
        </div>

        {/* 4-IMAGE INTERACTIVE GALLERY (PDF MODULE 2 SPEC) */}
        <section className="mb-8">
          <div className="rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 shadow-md">
            {/* Main Featured Photo */}
            <div className="relative aspect-[16/9] md:aspect-[21/9] w-full bg-slate-950 overflow-hidden">
              <img
                src={images[activeImageIndex]}
                alt={`${property.title} - Photo ${activeImageIndex + 1}`}
                className="w-full h-full object-cover transition-all duration-300"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider text-white shadow-md ${
                    property.listingType === "sale" ? "bg-green-700" : "bg-emerald-600"
                  }`}
                >
                  {property.listingType === "sale" ? "For Sale" : "For Rent"}
                </span>
                <span className="px-3 py-1 rounded-xl text-xs font-bold uppercase bg-slate-900/80 backdrop-blur-md text-white">
                  {property.propertyType}
                </span>
              </div>
            </div>

            {/* Thumbnails Row (up to 4 images) */}
            {images.length > 1 && (
              <div className="p-3 bg-slate-900 flex items-center gap-3 overflow-x-auto">
                {images.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-24 h-16 rounded-xl overflow-hidden border-2 transition shrink-0 ${
                      activeImageIndex === idx
                        ? "border-green-600 scale-105"
                        : "border-slate-700 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* DETAILS & BOOKING GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT 7 COLUMNS: SPECS, DESCRIPTION, AMENITIES, AND LEAFLET MAP */}
          <div className="lg:col-span-7 space-y-6">
            {/* Title & Price Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-slate-100 pb-5">
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    {property.title}
                  </h1>
                  <p className="mt-1.5 text-xs text-slate-500 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-green-600 shrink-0" />
                    <span>
                      {property.address}, {property.locality}, {property.city}
                    </span>
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  <span className="text-2xl sm:text-3xl font-black text-green-800 tracking-tight">
                    {formatINR(property.price, property.listingType)}
                  </span>
                  <span className="block text-[11px] text-slate-400 font-semibold mt-0.5">
                    {property.listingType === "rent" ? "Monthly Rent" : "Total Price"}
                  </span>
                </div>
              </div>

              {/* Quick Specs Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5">
                {property.bhk > 0 && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <BedDouble className="w-5 h-5 text-green-600 mb-1.5" />
                    <span className="block text-[10px] text-slate-400 uppercase font-bold">
                      Bedrooms
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      {property.bhk} BHK
                    </span>
                  </div>
                )}

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <Bath className="w-5 h-5 text-indigo-600 mb-1.5" />
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">
                    Bathrooms
                  </span>
                  <span className="text-sm font-bold text-slate-800">
                    {property.bathrooms} Baths
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <Maximize2 className="w-5 h-5 text-emerald-600 mb-1.5" />
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">
                    Super Area
                  </span>
                  <span className="text-sm font-bold text-slate-800">
                    {property.areaSqFt.toLocaleString("en-IN")} sq.ft
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <Sparkles className="w-5 h-5 text-amber-500 mb-1.5" />
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">
                    Furnishing
                  </span>
                  <span className="text-sm font-bold text-slate-800 capitalize">
                    {property.furnishing}
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-3">
                About this Property
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                <h2 className="text-base font-bold text-slate-900 mb-4">
                  Amenities & Facilities
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.amenities.map((item: string, i: number) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-medium text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* INTERACTIVE LEAFLET MAP SECTION (| Location - Matches Screenshot map.png) */}
            <PropertyMap
              city={property.city}
              locality={property.locality}
              address={property.address}
              title={property.title}
              price={property.price}
              formattedPrice={formatINR(property.price, property.listingType)}
            />
          </div>

          {/* RIGHT 5 COLUMNS: SCHEDULE A VIEWING CARD  */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            {/* PLATFORM BROKERAGE FEE CARD (1% Sale / 10% Rent) */}
            <PlatformFeeCard property={property} />

            <div className="bg-[#1a202c] text-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-800">
              {/* LISTED PRICE HEADER */}
              <div className="mb-4 pb-4 border-b border-slate-800">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
                  Listed Price
                </span>
                <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tracking-tight">
                  {formatINR(property.price, property.listingType)}
                </span>
              </div>

              {/* CARD TITLE */}
              <div className="flex items-center gap-2 mb-4">
                <CalendarCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white tracking-wide">
                  Schedule a Viewing
                </h3>
              </div>

              {bookingSuccess ? (
                <div className="p-5 rounded-2xl bg-emerald-950/60 border border-emerald-700/60 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-sm font-bold text-white">Viewing Scheduled!</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your viewing request for <b>{visitDate}</b> ({timeSlot}) has been registered. The owner will review and confirm within 24 hours.
                  </p>
                  <div className="pt-2 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => router.push("/dashboard?tab=appointments")}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-md"
                    >
                      View in My Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookingSuccess(false)}
                      className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition"
                    >
                      Schedule Another Time
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleScheduleVisit} className="space-y-4">
                  {bookingError && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                      {bookingError}
                    </div>
                  )}

                  {/* FULL NAME */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1 block">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full bg-[#27303f] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition"
                    />
                  </div>

                  {/* EMAIL */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1 block">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="w-full bg-[#27303f] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition"
                    />
                  </div>

                  {/* PHONE */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1 block">
                      Phone
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 91358 55899"
                      className="w-full bg-[#27303f] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition"
                    />
                  </div>

                  {/* DATE & TIME ROW */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1 block">
                        Date
                      </label>
                      <input
                        type="date"
                        required
                        min={minDateString}
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        className="w-full bg-[#27303f] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1 block">
                        Time
                      </label>
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full bg-[#27303f] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
                      >
                        <option value="10:00 AM - 01:00 PM">Morning (10-1 PM)</option>
                        <option value="02:00 PM - 06:00 PM">Afternoon (2-6 PM)</option>
                      </select>
                    </div>
                  </div>

                  {/* SUBMIT BUTTON */}
                  <button
                    type="submit"
                    disabled={submittingBooking}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/40 transition flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
                  >
                    {submittingBooking ? (
                      <>
                        <CircleDashed className="w-4 h-4 animate-spin" />
                        <span>Submitting Request...</span>
                      </>
                    ) : (
                      <span>Schedule Visit</span>
                    )}
                  </button>

                  <p className="text-[11px] text-slate-400 text-center mt-2">
                    Confirmed within 24 hours · No spam
                  </p>
                </form>
              )}
            </div>

            {/* OWNER INFO CARD */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Listed By Owner
              </h3>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-green-800 text-white font-bold text-base flex items-center justify-center">
                  {(property.owner?.name || "Owner").charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <span>{property.owner?.name || "Property Owner"}</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  </h4>
                  <p className="text-xs text-slate-400">Verified Seller</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                {property.owner?.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{property.owner.email}</span>
                  </div>
                )}
                {property.owner?.mobileNumber && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{property.owner.mobileNumber}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function PropertyDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <CircleDashed className="w-8 h-8 animate-spin text-green-600" />
        </div>
      }
    >
      <PropertyDetailContent />
    </Suspense>
  );
}
