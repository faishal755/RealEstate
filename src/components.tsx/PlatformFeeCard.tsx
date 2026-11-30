"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import axios from "axios";
import {
  AlertCircle,
  CheckCircle2,
  CircleDashed,
  CreditCard,
  FileText,
  Lock,
  Percent,
  Receipt,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { formatINR } from "@/lib/formatPrice";
import { loadRazorpay } from "@/lib/loadRazorpay";
import AuthModel from "./AuthModel";
import ReceiptModal from "./ReceiptModal";

interface PlatformFeeCardProps {
  property: any;
  onPaymentSuccess?: (payment: any) => void;
}

export default function PlatformFeeCard({ property, onPaymentSuccess }: PlatformFeeCardProps) {
  const { data: session } = useSession();

  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [hasPaid, setHasPaid] = useState(false);
  const [paymentRecord, setPaymentRecord] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Determine user's role:
  // If property owner: seller (sale) or landlord (rent)
  // Otherwise: buyer (sale) or tenant (rent)
  const isOwner =
    Boolean(session?.user?.id) &&
    (property?.owner?._id === session?.user?.id ||
      property?.owner === session?.user?.id ||
      property?.owner?._id?.toString() === session?.user?.id);

  const isSale = property?.listingType === "sale";
  const partyRole: "buyer" | "seller" | "tenant" | "landlord" = isOwner
    ? isSale
      ? "seller"
      : "landlord"
    : isSale
    ? "buyer"
    : "tenant";

  // Fee Calculation:
  // Sale: 1% from both buyer and seller
  // Rent: 10% from both tenant and landlord
  const feePercentage = isSale ? 1 : 10;
  const rawPrice = Number(property?.price) || 0;
  const calculatedFee = Math.max(
    1,
    Math.round(rawPrice * (isSale ? 0.01 : 0.1))
  );

  // Check if current user has already paid for this property
  const fetchPaymentStatus = async () => {
    if (!session?.user?.id || !property?._id) {
      setCheckingStatus(false);
      return;
    }

    try {
      setCheckingStatus(true);
      const res = await axios.get(
        `/api/payments?propertyId=${property._id}&role=${partyRole}`
      );
      if (res.data?.hasPaid && res.data.myPayments?.length > 0) {
        setHasPaid(true);
        setPaymentRecord(res.data.myPayments[0]);
      } else {
        setHasPaid(false);
        setPaymentRecord(null);
      }
    } catch (err) {
      console.error("Failed to check payment status:", err);
    } finally {
      setCheckingStatus(false);
    }
  };

  useEffect(() => {
    if (property?._id) {
      fetchPaymentStatus();
    }
  }, [property?._id, session?.user?.id, partyRole]);

  // Initiate Razorpay Checkout Flow
  const handlePay = async () => {
    setErrorMsg("");

    if (!session?.user) {
      setAuthModalOpen(true);
      return;
    }

    try {
      setLoading(true);

      // 1. Create order on server
      const { data } = await axios.post("/api/payments/create-order", {
        propertyId: property._id,
        partyRole,
      });

      // Demo / Sandbox mode fallback when test API keys are placeholders
      if (data.isDemoMode) {
        const verifyRes = await axios.post("/api/payments/verify", {
          razorpayOrderId: data.orderId,
          razorpayPaymentId: `pay_demo_${Date.now()}`,
          razorpaySignature: "demo_signature",
        });

        setPaymentRecord(verifyRes.data.payment);
        setHasPaid(true);
        setShowReceiptModal(true);
        if (onPaymentSuccess) {
          onPaymentSuccess(verifyRes.data.payment);
        }
        setLoading(false);
        return;
      }

      // 2. Ensure Razorpay SDK is loaded
      const scriptLoaded = await loadRazorpay();
      if (!scriptLoaded) {
        setErrorMsg("Failed to load Razorpay SDK. Please check your internet connection.");
        setLoading(false);
        return;
      }

      // 3. Configure Razorpay Checkout options
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "Sapphire IQ RealEstate",
        description: `${feePercentage}% ${partyRole.toUpperCase()} Fee - ${property.title.slice(0, 30)}`,
        image: "https://cdn-icons-png.flaticon.com/512/609/609803.png",
        order_id: data.orderId,
        handler: async function (response: any) {
          try {
            setLoading(true);
            const verifyRes = await axios.post("/api/payments/verify", {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            setPaymentRecord(verifyRes.data.payment);
            setHasPaid(true);
            setShowReceiptModal(true);
            if (onPaymentSuccess) {
              onPaymentSuccess(verifyRes.data.payment);
            }
          } catch (verifyErr: any) {
            setErrorMsg(
              verifyErr.response?.data?.message || "Payment signature verification failed."
            );
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: session.user.name || "",
          email: session.user.email || "",
        },
        notes: {
          propertyId: property._id,
          partyRole,
        },
        theme: {
          color: "#16a34a",
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.on("payment.failed", function (failResponse: any) {
        setErrorMsg(
          failResponse.error?.description || "Payment failed. Please try again."
        );
        setLoading(false);
      });
      razorpay.open();
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Could not initiate payment. Please check Razorpay keys.";
      setErrorMsg(msg);
      setLoading(false);
    }
  };

  if (!property) return null;

  return (
    <>
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm overflow-hidden relative">
        {/* TOP BADGE */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs border border-emerald-100">
              <Percent className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                Platform Brokerage Policy
              </span>
              <h3 className="text-sm font-extrabold text-slate-900">
                {isOwner
                  ? isSale
                    ? "Seller Platform Fee (1%)"
                    : "Landlord Rental Fee (10%)"
                  : isSale
                  ? "Buyer Deal Fee & Lock (1%)"
                  : "Tenant Rental Fee & Lock (10%)"}
              </h3>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
              hasPaid
                ? "bg-green-50 text-green-700 border-green-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            {hasPaid ? "Paid & Verified" : "Pending Payment"}
          </span>
        </div>

        {/* PRICING BREAKDOWN CARD */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2.5 text-xs text-slate-600 mb-4">
          <div className="flex justify-between items-center">
            <span>{isSale ? "Property Sale Price:" : "Monthly Rent:"}</span>
            <span className="font-semibold text-slate-800">
              {formatINR(property.price, property.listingType)}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span>
              Nominal Platform Charge ({feePercentage}%):
            </span>
            <span className="font-bold text-emerald-700">
              ₹{calculatedFee.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="border-t border-slate-200/80 pt-2 flex justify-between items-baseline">
            <span className="font-bold text-slate-800">Total Payable:</span>
            <span className="text-base font-extrabold text-slate-900">
              ₹{calculatedFee.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* ERROR NOTIFICATION */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Payment Notice</p>
              <p className="text-[11px] mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* PAID STATE VS ACTION BUTTON */}
        {hasPaid ? (
          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-green-50 border border-green-200 text-green-800 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                <div>
                  <p className="font-bold">Deal Reservation Active</p>
                  <p className="text-[11px] text-green-700">
                    Receipt: {paymentRecord?.receipt || "Confirmed"}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowReceiptModal(true)}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition"
            >
              <Receipt className="w-4 h-4" />
              <span>View & Print Receipt</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handlePay}
              disabled={loading || checkingStatus}
              className="w-full py-3.5 px-4 rounded-2xl bg-green-700 hover:bg-green-600 active:scale-[0.99] text-white font-extrabold text-xs shadow-md shadow-green-900/20 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <CircleDashed className="w-4 h-4 animate-spin" />
                  <span>Processing Checkout...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>
                    Pay ₹{calculatedFee.toLocaleString("en-IN")} via Razorpay
                  </span>
                </>
              )}
            </button>

            {/* PAYMENT LOGOS & POLICY TEXT */}
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 px-1">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
                <span>UPI, Cards, NetBanking</span>
              </span>
              <span>256-bit SSL</span>
            </div>
          </div>
        )}

        {/* POLICY FOOTNOTE */}
        <p className="mt-4 text-[11px] text-slate-400 text-center leading-relaxed">
          {isSale
            ? "1% nominal platform charge is collected from both buyer & seller on property sale deals."
            : "10% of one month rent is collected from both tenant & landlord on rental deals."}
        </p>
      </div>

      {/* LOGIN MODAL PROMPT IF NOT LOGGED IN */}
      <AuthModel open={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      {/* RECEIPT MODAL */}
      <ReceiptModal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        payment={paymentRecord}
      />
    </>
  );
}
