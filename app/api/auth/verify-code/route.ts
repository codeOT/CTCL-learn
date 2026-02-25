import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { error: "Email and verification code are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Find user by email only first to check if they exist
    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    
    if (!user) {
      return NextResponse.json(
        { error: "User not found with this email" },
        { status: 404 }
      );
    }
    // Check if already verified
    if (user.emailVerified) {
      return NextResponse.json(
        { error: "Email is already verified. Please log in." },
        { status: 400 }
      );
    }

    // Check if code exists
    if (!user.verificationCode) {
      return NextResponse.json(
        { error: "No verification code found. Please sign up again or request a new code." },
        { status: 400 }
      );
    }

    // Check if code has expired
    if (!user.verificationCodeExpiry || user.verificationCodeExpiry < new Date()) {
      return NextResponse.json(
        { error: "Verification code has expired. Please request a new one." },
        { status: 400 }
      );
    }

    // Compare codes
    const dbCode = user.verificationCode.toString().trim();
    const providedCode = code.toString().trim();
    

    if (dbCode !== providedCode) {
      return NextResponse.json(
        { error: "Invalid verification code. Please check and try again." },
        { status: 400 }
      );
    }

    // Verify the user
    user.emailVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpiry = undefined;
    await user.save();

 

    return NextResponse.json({
      success: true,
      message: "Email verified successfully! You can now log in.",
    });
  } catch (error: any) {
    console.error("CRITICAL ERROR in verify-code:", error);
    return NextResponse.json(
      { error: "Failed to verify code" },
      { status: 500 }
    );
  }
}