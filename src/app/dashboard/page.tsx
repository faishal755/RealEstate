"use client";
import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Nav from "@/components.tsx/Nav";
import Footer from "@/components.tsx/Footer";
import AuthModel from "@/components.tsx/AuthModel";
import ReceiptModal from "@/components.tsx/ReceiptModal";
import { formatINR } from "@/lib/formatPrice";
import axios from "axios";
import {
  Ban,
  Building,
  Building2,
  Calendar,
  CheckCircle2,
  CircleDashed,
  Clock,
  CreditCard,
  Eye,
  FileText,
  Home,
  Inbox,
  LogOut,
  Mail,
  MapPin,
  Phone,
  PlusCircle,
  Receipt,
  ShieldCheck,
  Trash2,
  User,
  XCircle,
} from "lucide-react";

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();

  const [activeTab, setActiveTab] = useState<"properties" | "appointments" | "inquiries" | "payments">(
    (searchParams.get("tab") as any) || "properties"
  );

  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Data states
  const [myProperties, setMyProperties] = useState<any[]>([]);
  const [myAppointments, setMyAppointments] = useState<any[]>([]);
  const [receivedInquiries, setReceivedInquiries] = useState<any[]>([]);
  const [myPayments, setMyPayments] = useState<any[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Fetch Dashboard Data
  const loadDashboardData = async () => {
    if (!session?.user?.id) return;
    setLoading(true);

    try {
      const [propRes, apptRes, inqRes, payRes] = await Promise.allSettled([
        axios.get(`/api/properties?owner=${session.user.id}`),
        axios.get("/api/appointments?type=my"),
        axios.get("/api/appointments?type=received"),
        axios.get("/api/payments"),
      ]);

      if (propRes.status === "fulfilled") {
        setMyProperties(propRes.value.data.properties || []);
      } else {
        console.warn("Could not load properties:", propRes.reason);
      }

      if (apptRes.status === "fulfilled") {
        setMyAppointments(apptRes.value.data.appointments || []);
      } else {
        console.warn("Could not load appointments:", apptRes.reason);
      }

      if (inqRes.status === "fulfilled") {
        setReceivedInquiries(inqRes.value.data.appointments || []);
      } else {
        console.warn("Could not load inquiries:", inqRes.reason);
      }

      if (payRes.status === "fulfilled") {
        setMyPayments(payRes.value.data.payments || []);
      } else {
        console.warn("Could not load payments:", payRes.reason);
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.id) {
      loadDashboardData();
    } else if (status === "unauthenticated") {
      setLoading(false);
    }
  }, [session, status]);

  // Handle Cancel Appointment (for booker)
  const handleCancelAppointment = async (appointmentId: string) => {
    if (!confirm("Are you sure you want to cancel this viewing appointment?")) return;
    setActionLoadingId(appointmentId);

    try {
      await axios.patch(`/api/appointments/${appointmentId}`, {
        status: "cancelled",
      });
      loadDashboardData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to cancel appointment.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Handle Confirm / Decline Request (for property owner)
  const handleUpdateStatus = async (appointmentId: string, newStatus: "confirmed" | "cancelled") => {
    setActionLoadingId(appointmentId);

    try {
      await axios.patch(`/api/appointments/${appointmentId}`, {
        status: newStatus,
      });
      loadDashboardData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update appointment status.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Handle Delete Property
  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm("Are you sure you want to delete this property listing?")) return;
    setActionLoadingId(propertyId);

    try {
      await axios.delete(`/api/properties/${propertyId}`);
      loadDashboardData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete property.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Status Badge Component
  const renderStatusBadge = (status: string) => {
    if (status === "confirmed") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Confirmed
        </span>
      );
    }
    if (status === "cancelled") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle className="w-3.5 h-3.5" />
          Cancelled
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
        <Clock className="w-3.5 h-3.5" />
        Pending
      </span>
    );
  };

  // Unauthenticated / Protected Route Guard
  if (status === "unauthenticated" || (!session?.user && !loading)) {
    return (
      <div className="w-full min-h-screen bg-slate-50 flex flex-col pt-32 pb-20">
        <div className="max-w-md mx-auto px-6 text-center my-auto">
          <div className="w-16 h-16 rounded-3xl bg-green-50 text-green-600 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Sign In Required
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
            Please sign in to access your properties, manage viewing schedules, and view visitor inquiries.
          </p>
          <button
            onClick={() => setAuthModalOpen(true)}
            className="mt-6 px-6 py-3 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-lg shadow-green-500/25 transition"
          >
            Sign In to Dashboard
          </button>
        </div>
        <AuthModel open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
        {/* DASHBOARD HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-green-600  text-white font-bold text-xl flex items-center justify-center shadow-lg shadow-green-500/20">
              {(session?.user?.name || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {session?.user?.name || "Welcome Back"}
                </h1>
                <span className="px-2 py-0.5 text-[10px] uppercase font-bold rounded-md bg-green-50 text-green-600 border border-green-600">
                  {(session?.user as any)?.role || "User"}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {session?.user?.email}
              </p>
            </div>
          </div>

          {/* Quick Action: Post Property */}
          <button
            onClick={() => router.push("/properties/new")}
            className="px-5 py-3 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-md shadow-green-500/20 transition flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            Post New Property
          </button>
        </div>

        {/* STATS TILES */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div
            onClick={() => setActiveTab("properties")}
            className={`p-5 rounded-2xl border transition cursor-pointer ${
              activeTab === "properties"
                ? "bg-white border-green-600 shadow-md ring-1 ring-green-600"
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              My Listed Properties
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {myProperties.length}
            </p>
          </div>

          <div
            onClick={() => setActiveTab("appointments")}
            className={`p-5 rounded-2xl border transition cursor-pointer ${
              activeTab === "appointments"
                ? "bg-white border-green-600 shadow-md ring-1 ring-green-600"
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              My Booked Viewings
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {myAppointments.length}
            </p>
          </div>

          <div
            onClick={() => setActiveTab("inquiries")}
            className={`p-5 rounded-2xl border transition cursor-pointer ${
              activeTab === "inquiries"
                ? "bg-white border-green-600 shadow-md ring-1 ring-green-600"
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Inquiries Received
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {receivedInquiries.length}
            </p>
          </div>

          <div
            onClick={() => setActiveTab("payments")}
            className={`p-5 rounded-2xl border transition cursor-pointer ${
              activeTab === "payments"
                ? "bg-white border-green-600 shadow-md ring-1 ring-green-600"
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Platform Fees Paid
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {myPayments.length}
            </p>
          </div>
        </div>

        {/* TABS NAVIGATION */}
        <div className="flex border-b border-slate-200 mb-6 gap-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab("properties")}
            className={`pb-3 text-xs font-bold transition border-b-2 flex items-center gap-2 whitespace-nowrap ${
              activeTab === "properties"
                ? "border-green-600 text-green-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Home className="w-4 h-4" />
            My Properties ({myProperties.length})
          </button>

          <button
            onClick={() => setActiveTab("appointments")}
            className={`pb-3 text-xs font-bold transition border-b-2 flex items-center gap-2 whitespace-nowrap ${
              activeTab === "appointments"
                ? "border-green-600 text-green-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Calendar className="w-4 h-4" />
            My Booked Visits ({myAppointments.length})
          </button>

          <button
            onClick={() => setActiveTab("inquiries")}
            className={`pb-3 text-xs font-bold transition border-b-2 flex items-center gap-2 whitespace-nowrap ${
              activeTab === "inquiries"
                ? "border-green-600 text-green-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Inbox className="w-4 h-4" />
            Received Requests ({receivedInquiries.length})
          </button>

          <button
            onClick={() => setActiveTab("payments")}
            className={`pb-3 text-xs font-bold transition border-b-2 flex items-center gap-2 whitespace-nowrap ${
              activeTab === "payments"
                ? "border-green-600 text-green-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <CreditCard className="w-4 h-4" />
            Platform Fees & Receipts ({myPayments.length})
          </button>
        </div>

        {/* TAB 1: MY PROPERTIES */}
        {activeTab === "properties" && (
          <div>
            {loading ? (
              <div className="py-20 flex justify-center">
                <CircleDashed className="w-8 h-8 animate-spin text-green-600" />
              </div>
            ) : myProperties.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
                <Building className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">
                  No properties listed yet
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Ready to sell or rent out your property? List it on Sapphire IQ to start receiving viewing appointments.
                </p>
                <button
                  onClick={() => router.push("/properties/new")}
                  className="mt-5 px-6 py-2.5 rounded-xl bg-green-600 text-white font-bold text-xs"
                >
                  Post Your First Property
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myProperties.map((prop) => (
                  <div
                    key={prop._id}
                    className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                        <img
                          src={
                            prop.images?.[0] ||
                            "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80"
                          }
                          alt={prop.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase text-white bg-green-600 shadow-sm">
                          {prop.listingType === "sale" ? "For Sale" : "For Rent"}
                        </span>
                      </div>

                      <div className="p-5">
                        <span className="text-lg font-extrabold text-slate-900">
                          {formatINR(prop.price, prop.listingType)}
                        </span>
                        <h4 className="text-sm font-bold text-slate-800 line-clamp-1 mt-1">
                          {prop.title}
                        </h4>
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>
                            {prop.locality}, {prop.city}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="p-5 pt-0 flex items-center gap-2 border-t border-slate-100 mt-2">
                      <button
                        onClick={() => router.push(`/properties/${prop._id}`)}
                        className="flex-1 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 flex items-center justify-center gap-1.5 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                      <button
                        onClick={() => handleDeleteProperty(prop._id)}
                        disabled={actionLoadingId === prop._id}
                        className="p-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MY BOOKED VISITS */}
        {activeTab === "appointments" && (
          <div>
            {loading ? (
              <div className="py-20 flex justify-center">
                <CircleDashed className="w-8 h-8 animate-spin text-green-600" />
              </div>
            ) : myAppointments.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">
                  No appointments booked
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  You haven't scheduled any property tours yet. Browse available properties to request a visit.
                </p>
                <button
                  onClick={() => router.push("/properties")}
                  className="mt-5 px-6 py-2.5 rounded-xl bg-green-600 text-white font-bold text-xs"
                >
                  Explore Properties
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myAppointments.map((appt) => {
                  const visitDateFormatted = new Date(appt.visitDate).toLocaleDateString(
                    "en-IN",
                    { weekday: "short", day: "numeric", month: "short", year: "numeric" }
                  );

                  return (
                    <div
                      key={appt._id}
                      className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                    >
                      <div className="flex items-start sm:items-center gap-4">
                        {appt.property?.images?.[0] && (
                          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                            <img
                              src={appt.property.images[0]}
                              alt={appt.property.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900">
                              {appt.property?.title || "Property"}
                            </h4>
                            {renderStatusBadge(appt.status)}
                          </div>

                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {appt.property?.locality}, {appt.property?.city}
                            </span>
                          </p>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-1 font-medium">
                            <span className="flex items-center gap-1 text-green-600">
                              <Calendar className="w-3.5 h-3.5" />
                              {visitDateFormatted}
                            </span>
                            <span>&bull;</span>
                            <span className="flex items-center gap-1 text-slate-500">
                              <Clock className="w-3.5 h-3.5" />
                              {appt.timeSlot}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Cancel Action */}
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          onClick={() => router.push(`/properties/${appt.property?._id}`)}
                          className="px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200 transition"
                        >
                          View Property
                        </button>

                        {appt.status !== "cancelled" && (
                          <button
                            onClick={() => handleCancelAppointment(appt._id)}
                            disabled={actionLoadingId === appt._id}
                            className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs border border-rose-200 transition flex items-center gap-1.5"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            Cancel Visit
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: RECEIVED VIEWING REQUESTS (INQUIRIES) */}
        {activeTab === "inquiries" && (
          <div>
            {loading ? (
              <div className="py-20 flex justify-center">
                <CircleDashed className="w-8 h-8 animate-spin text-green-600" />
              </div>
            ) : receivedInquiries.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
                <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">
                  No inquiries received yet
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  When potential buyers or renters schedule viewing appointments for your properties, they will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {receivedInquiries.map((inq) => {
                  const visitDateFormatted = new Date(inq.visitDate).toLocaleDateString(
                    "en-IN",
                    { weekday: "short", day: "numeric", month: "short", year: "numeric" }
                  );

                  return (
                    <div
                      key={inq._id}
                      className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Requested For Listing
                          </span>
                          <h4 className="text-sm font-bold text-slate-900">
                            {inq.property?.title}
                          </h4>
                        </div>
                        {renderStatusBadge(inq.status)}
                      </div>

                      {/* Visitor details & Slot */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase font-bold text-slate-400">
                            Visitor Details
                          </span>
                          <p className="font-bold text-slate-800">
                            {inq.user?.name || inq.guestName || "Guest User"}
                          </p>
                          <p className="text-slate-500 flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                            {inq.user?.email || inq.guestEmail}
                          </p>
                          {(inq.user?.mobileNumber || inq.guestPhone) && (
                            <p className="text-slate-500 flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-slate-400" />
                              {inq.user?.mobileNumber || inq.guestPhone}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] uppercase font-bold text-slate-400">
                            Requested Slot
                          </span>
                          <p className="font-bold text-green-800 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {visitDateFormatted}
                          </p>
                          <p className="text-slate-600 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            {inq.timeSlot}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] uppercase font-bold text-slate-400">
                            Visitor Notes
                          </span>
                          <p className="text-slate-600 italic">
                            {inq.notes ? `"${inq.notes}"` : "No special notes provided."}
                          </p>
                        </div>
                      </div>

                      {/* Owner Decision Action Buttons */}
                      {inq.status === "pending" && (
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleUpdateStatus(inq._id, "cancelled")}
                            disabled={actionLoadingId === inq._id}
                            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                          >
                            Decline
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(inq._id, "confirmed")}
                            disabled={actionLoadingId === inq._id}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Confirm Appointment
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PLATFORM FEES & RECEIPTS */}
        {activeTab === "payments" && (
          <div>
            {loading ? (
              <div className="py-20 flex justify-center">
                <CircleDashed className="w-8 h-8 animate-spin text-green-600" />
              </div>
            ) : myPayments.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center mx-auto mb-3">
                  <CreditCard className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  No payment transactions yet
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
                  When you reserve a property (1% platform fee for purchase or 10% for rent) or pay the seller/landlord platform charge for your listing, your verified receipts will appear here.
                </p>
                <button
                  onClick={() => router.push("/properties")}
                  className="mt-5 px-6 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-md shadow-green-500/20 transition"
                >
                  Explore Properties
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myPayments.map((pay) => {
                  const payDate = new Date(pay.createdAt).toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });
                  const prop = pay.property || {};
                  const isSale = pay.transactionType === "sale";
                  const roleLabel =
                    pay.partyRole === "buyer"
                      ? "Buyer Fee (1%)"
                      : pay.partyRole === "seller"
                      ? "Seller Fee (1%)"
                      : pay.partyRole === "tenant"
                      ? "Tenant Fee (10%)"
                      : "Landlord Fee (10%)";

                  return (
                    <div
                      key={pay._id}
                      className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-slate-300 transition"
                    >
                      <div className="flex items-start sm:items-center gap-4">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                          <img
                            src={
                              prop.images?.[0] ||
                              "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=400&q=80"
                            }
                            alt={prop.title || "Property"}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-700 border border-green-200">
                              {roleLabel}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-slate-100 text-slate-600">
                              {isSale ? "Sale Deal" : "Rental Deal"}
                            </span>
                          </div>

                          <h4 className="text-sm font-extrabold text-slate-900 line-clamp-1">
                            {prop.title || pay.notes?.propertyTitle || "Property Deal"}
                          </h4>

                          <p className="text-xs text-slate-400">
                            Receipt: <span className="font-mono text-slate-600">{pay.receipt}</span> &bull; {payDate}
                          </p>
                        </div>
                      </div>

                      {/* AMOUNT & ACTIONS */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between md:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">
                            Amount Paid
                          </span>
                          <span className="text-base sm:text-lg font-black text-green-700">
                            ₹{pay.feeAmount?.toLocaleString("en-IN")}
                          </span>
                          <span className="text-[11px] text-slate-400 block font-mono truncate max-w-[150px]">
                            ID: {pay.razorpayPaymentId || "Verified"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedReceipt(pay);
                              setShowReceiptModal(true);
                            }}
                            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            <span>Receipt</span>
                          </button>

                          {prop._id && (
                            <button
                              type="button"
                              onClick={() => router.push(`/properties/${prop._id}`)}
                              className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200 transition"
                            >
                              Property
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* RECEIPT MODAL */}
      <ReceiptModal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        payment={selectedReceipt}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <>
      <Nav />
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <CircleDashed className="w-8 h-8 animate-spin text-green-800" />
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
      <Footer />
    </>
  );
}
