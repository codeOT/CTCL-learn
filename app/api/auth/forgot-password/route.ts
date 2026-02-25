import { NextResponse } from "next/server";
import connectDB from '@/lib/mongodb';
import User from "@/models/User";
import nodemailer from "nodemailer";
import crypto from "crypto";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json({
        success: true,
        message: "If an account exists with this email, you will receive a new password.",
      });
    }

    // Generate a secure random password (12 characters)
    const newPassword = crypto.randomBytes(8).toString('hex'); // This creates a 16-character hex string
    
    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user's password in database
    user.password = hashedPassword;
    await user.save();

    // Setup email transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // Send new password email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your New Password",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f8f9fa; padding: 30px; }
            .password-box { background: white; border: 2px dashed #2563eb; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0; }
            .password { font-size: 24px; font-weight: bold; color: #2563eb; letter-spacing: 2px; font-family: 'Courier New', monospace; }
            .footer { background: #e5e7eb; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; font-size: 14px; color: #6b7280; }
            .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
            .security-tip { background: #dbeafe; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔑 New Password Generated</h1>
            </div>
            
            <div class="content">
              <p>Hello,</p>
              
              <p>We received a request to reset your password for your Training Platform account. A new password has been generated for you.</p>
              
              <div class="password-box">
                <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">Your New Password:</p>
                <div class="password">${newPassword}</div>
              </div>
              
              <div class="security-tip">
                <p style="margin: 0;"><strong>🛡️ Security Recommendation:</strong></p>
                <p style="margin: 5px 0 0 0;">For your security, please change this password to something memorable after logging in. Go to your account settings to update your password.</p>
              </div>
              
              <div class="warning">
                <p style="margin: 0;"><strong>⚠️ Important:</strong></p>
                <p style="margin: 5px 0 0 0;">If you didn't request this password reset, please contact our support team immediately as someone may be trying to access your account.</p>
              </div>
              
              <p><strong>Next Steps:</strong></p>
              <ol>
                <li>Use the password above to log in to your account</li>
                <li>Go to your profile settings</li>
                <li>Change your password to something you'll remember</li>
              </ol>
              
              <p>Best regards,<br>
              <strong>The Training Team</strong></p>
            </div>
            
            <div class="footer">
              <p>This is an automated message. Please do not reply to this email.</p>
              <p>Keep this email secure and delete it after changing your password.</p>
              <p>© ${new Date().getFullYear()} Training Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({
      success: true,
      message: "If an account exists with this email, you will receive a new password.",
    });
  } catch (error: any) {
    console.error("Error in forgot password:", error);
    return NextResponse.json(
      { error: "Failed to process password reset request" },
      { status: 500 }
    );
  }
}