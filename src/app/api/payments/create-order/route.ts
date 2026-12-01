import { auth } from "@/auth";
import connectDb from "@/lib/db";
import Property from "@/models/property.model";
import User from "@/models/user.model";
import Payment, { PartyRole } from "@/models/payment.model";
import { calculatePlatformFee, getRazorpayInstance } from "@/lib/razorpay";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in to proceed with payment." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { propertyId, partyRole } = body as {
      propertyId: string;
      partyRole: PartyRole;
    };

    if (!propertyId || !partyRole) {
      return NextResponse.json(
        { message: "Property ID and party role are required." },
        { status: 400 }
      );
    }

    const validRoles: PartyRole[] = ["buyer", "seller", "tenant", "landlord"];
    if (!validRoles.includes(partyRole)) {
      return NextResponse.json(
        { message: `Invalid party role. Must be one of: ${validRoles.join(", ")}` },
        { status: 400 }
      );
    }

    await connectDb();

    const property = await Property.findById(propertyId).populate({
      path: "owner",
      select: "name email mobileNumber",
      model: User,
    });

    if (!property) {
      return NextResponse.json(
        { message: "Property not found." },
        { status: 404 }
      );
    }

    // Role-listingType compatibility enforcement:
    // - Sale: buyer & seller
    // - Rent: tenant & landlord
    if (property.listingType === "sale" && !["buyer", "seller"].includes(partyRole)) {
      return NextResponse.json(
        { message: "For properties on sale, role must be 'buyer' or 'seller'." },
        { status: 400 }
      );
    }

    if (property.listingType === "rent" && !["tenant", "landlord"].includes(partyRole)) {
      return NextResponse.json(
        { message: "For rental properties, role must be 'tenant' or 'landlord'." },
        { status: 400 }
      );
    }

    // If paying as seller or landlord, verify user is indeed the owner or admin
    const isOwner = property.owner?._id?.toString() === session.user.id || property.owner?.toString() === session.user.id;
    const isAdmin = (session.user as any)?.role === "admin";

    if ((partyRole === "seller" || partyRole === "landlord") && !isOwner && !isAdmin) {
      return NextResponse.json(
        { message: "Only the property owner can pay the seller/landlord platform fee." },
        { status: 403 }
      );
    }

    // Check if user already completed this payment
    const existingPayment = await Payment.findOne({
      property: property._id,
      user: session.user.id,
      partyRole,
      status: "completed",
    });

    if (existingPayment) {
      return NextResponse.json(
        {
          message: `Platform fee for ${partyRole} has already been paid for this property.`,
          alreadyPaid: true,
          payment: existingPayment,
        },
        { status: 400 }
      );
    }

    // Calculate platform fee:
    // - Sale: 1% from both buyer and seller
    // - Rent: 10% from both tenant and landlord
    const { feePercentage, feeAmount } = calculatePlatformFee(
      property.price,
      property.listingType
    );

    // Razorpay requires amount in smallest currency unit (paise)
    const amountInPaise = Math.round(feeAmount * 100);
    const receipt = `rcpt_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    const keyId =
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || "";
    const isDemoMode = !keyId || keyId.includes("placeholder");

    let orderId: string;
    let orderAmount = amountInPaise;
    let orderCurrency = "INR";

    if (isDemoMode) {
      // Demo / Sandbox mode when API keys are not yet configured
      orderId = `order_mock_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    } else {
      const razorpay = getRazorpayInstance();
      const razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt,
        notes: {
          propertyId: property._id.toString(),
          userId: session.user.id,
          partyRole,
          listingType: property.listingType,
          propertyTitle: property.title.slice(0, 40),
        },
      });
      orderId = razorpayOrder.id;
      orderAmount = razorpayOrder.amount as number;
      orderCurrency = razorpayOrder.currency;
    }

    // Create pending Payment record in DB
    const newPayment = await Payment.create({
      user: session.user.id,
      property: property._id,
      partyRole,
      transactionType: property.listingType,
      propertyPrice: property.price,
      feePercentage,
      feeAmount,
      currency: "INR",
      razorpayOrderId: orderId,
      status: "pending",
      receipt,
      customerName: session.user.name || undefined,
      customerEmail: session.user.email || undefined,
      notes: {
        propertyTitle: property.title,
        propertyCity: property.city,
        isDemoMode,
      },
    });

    return NextResponse.json(
      {
        orderId,
        amount: orderAmount,
        currency: orderCurrency,
        feeAmount,
        feePercentage,
        propertyTitle: property.title,
        listingType: property.listingType,
        propertyPrice: property.price,
        partyRole,
        receipt,
        paymentRecordId: newPayment._id,
        keyId,
        isDemoMode,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating Razorpay order:", error);
    return NextResponse.json(
      {
        message:
          error?.error?.description ||
          error.message ||
          "Failed to initiate payment order.",
      },
      { status: 500 }
    );
  }
}
