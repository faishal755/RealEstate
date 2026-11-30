import Razorpay from "razorpay";
import crypto from "crypto";

/**
 * Initializes and returns a Razorpay client instance.
 */
export function getRazorpayInstance(): Razorpay {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    throw new Error(
      "Razorpay API keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are missing in environment variables."
    );
  }

  return new Razorpay({
    key_id,
    key_secret,
  });
}

/**
 * Calculates platform brokerage / service fee according to business policy:
 * - Sale: 1% from both buyer and seller
 * - Rent: 10% (of 1-month rent) from both tenant and landlord
 */
export function calculatePlatformFee(
  price: number,
  listingType: "sale" | "rent"
): { feePercentage: number; feeAmount: number } {
  const safePrice = Math.max(0, Number(price) || 0);

  if (listingType === "rent") {
    // 5% of monthly rental value
    const feePercentage = 5;
    const feeAmount = Math.max(1, Math.round(safePrice * 0.5));
    return { feePercentage, feeAmount };
  } else {
    // 1/2% of total property sale price
    const feePercentage = 0.5;
    const feeAmount = Math.max(1, Math.round(safePrice * 0.05));
    return { feePercentage, feeAmount };
  }
}

/**
 * Verifies the Razorpay payment signature using HMAC SHA-256.
 */
export function verifyRazorpaySignature({
  orderId,
  paymentId,
  signature,
}: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new Error("RAZORPAY_KEY_SECRET is not configured.");
  }

  const payload = `${orderId}|${paymentId}`;
  const generatedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(generatedSignature, "utf-8"),
      Buffer.from(signature, "utf-8")
    );
  } catch {
    return false;
  }
}
