import { auth } from "@/auth";
import connectDb from "@/lib/db";
import Payment from "@/models/payment.model";
import Property from "@/models/property.model";
import User from "@/models/user.model";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { sendMail } from "@/lib/sendMail";
import { formatINR } from "@/lib/formatPrice";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in to verify payment." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json(
        {
          message:
            "Missing Razorpay payment verification parameters (orderId, paymentId, or signature).",
        },
        { status: 400 }
      );
    }

    const isDemo = razorpayOrderId.startsWith("order_mock_");

    if (!isDemo) {
      // Verify cryptographic signature
      const isValid = verifyRazorpaySignature({
        orderId: razorpayOrderId,
        paymentId: razorpayPaymentId,
        signature: razorpaySignature,
      });

      if (!isValid) {
        await connectDb();
        await Payment.findOneAndUpdate(
          { razorpayOrderId },
          { status: "failed" }
        );

        return NextResponse.json(
          { message: "Invalid payment signature. Verification failed." },
          { status: 400 }
        );
      }
    }

    await connectDb();

    // Update payment record to completed
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId },
      {
        $set: {
          status: "completed",
          razorpayPaymentId,
          razorpaySignature,
        },
      },
      { new: true }
    )
      .populate({ path: "user", select: "name email", model: User })
      .populate({
        path: "property",
        model: Property,
        populate: { path: "owner", select: "name email mobileNumber", model: User },
      });

    if (!payment) {
      return NextResponse.json(
        { message: "Payment record not found for this order." },
        { status: 404 }
      );
    }

    // Send email confirmation in background safely
    try {
      const userEmail = (payment.user as any)?.email;
      const userName = (payment.user as any)?.name || "Valued User";
      const prop = payment.property as any;
      const propTitle = prop?.title || "Property";
      const feeFormatted = `₹${payment.feeAmount.toLocaleString("en-IN")}`;
      const roleLabel =
        payment.partyRole === "buyer"
          ? "Buyer Deal Platform Fee"
          : payment.partyRole === "tenant"
          ? "Tenant Rental Platform Fee"
          : payment.partyRole === "seller"
          ? "Seller Listing & Deal Platform Fee"
          : "Landlord Rental Platform Fee";

      if (userEmail) {
        const receiptHtml = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
            <div style="text-align: center; margin-bottom: 24px;">
              <h2 style="color: #15803d; margin: 0;">Payment Receipt & Confirmation</h2>
              <p style="color: #64748b; font-size: 14px; margin-top: 4px;">Sapphire IQ RealEstate Platform</p>
            </div>
            
            <p>Dear <strong>${userName}</strong>,</p>
            <p>Thank you for your payment. Your platform fee transaction for <strong>${propTitle}</strong> has been successfully processed.</p>
            
            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 20px 0;">
              <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                <tr>
                  <td style="padding: 8px 0; color: #64748b;">Receipt ID:</td>
                  <td style="padding: 8px 0; text-align: right; font-weight: bold;">${payment.receipt}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #64748b;">Razorpay Payment ID:</td>
                  <td style="padding: 8px 0; text-align: right; font-family: monospace;">${razorpayPaymentId}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #64748b;">Fee Type:</td>
                  <td style="padding: 8px 0; text-align: right; font-weight: 600;">${roleLabel} (${payment.feePercentage}%)</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #64748b;">Property Price / Rent:</td>
                  <td style="padding: 8px 0; text-align: right;">${formatINR(payment.propertyPrice, payment.transactionType)}</td>
                </tr>
                <tr style="border-top: 1px dashed #cbd5e1;">
                  <td style="padding: 12px 0 4px 0; color: #0f172a; font-weight: bold; font-size: 16px;">Amount Paid:</td>
                  <td style="padding: 12px 0 4px 0; text-align: right; color: #15803d; font-weight: bold; font-size: 18px;">${feeFormatted}</td>
                </tr>
              </table>
            </div>

            <p style="font-size: 13px; color: #64748b;">
              You can access your property dashboard anytime to view contact details, download invoices, or manage scheduled visits.
            </p>
            <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
            <p style="font-size: 12px; color: #94a3b8; text-align: center;">
              Sapphire IQ RealEstate Platform • Secure Payments powered by Razorpay
            </p>
          </div>
        `;

        await sendMail(userEmail, `Payment Confirmation - ${propTitle}`, receiptHtml);
      }
    } catch (mailError) {
      console.warn("Could not dispatch receipt email:", mailError);
      // Non-blocking: continue response
    }

    return NextResponse.json(
      {
        success: true,
        message: "Payment successfully verified and confirmed.",
        payment,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error verifying Razorpay payment:", error);
    return NextResponse.json(
      { message: `Payment verification error: ${error.message || error}` },
      { status: 500 }
    );
  }
}
