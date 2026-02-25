import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import nodemailer from "nodemailer";

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json();

    // Validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 },
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 },
      );
    }

    await connectDB();

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists with this email" },
        { status: 400 },
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate 6-digit verification code
    const verificationCode = Math.floor(
      100000 + Math.random() * 900000,
    ).toString();
    const verificationCodeExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "user",
      emailVerified: false,
      verificationCode,
      verificationCodeExpiry,
    });

    // Setup email transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // Send verification email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Verify Your Email - CTCL Training Platform",
      html: `
        <!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6; 
      color: #1f2937;
      
      padding: 40px 20px;
    }
    
    .email-wrapper {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }
    
    .header {
      background: linear-gradient(135deg, #d1f33b 0%, #15c40e 100%);
      padding: 48px 40px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    
    .header::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
      animation: pulse 4s ease-in-out infinite;
    }
    
    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 0.5; }
      50% { transform: scale(1.1); opacity: 0.8; }
    }
    
    .logo {
      width: 64px;
      height: 64px;
      background: white;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      font-size: 32px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
      position: relative;
      z-index: 1;
    }
    
    .header h1 {
      color: white;
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 8px;
      position: relative;
      z-index: 1;
    }
    
    .header p {
      color: rgba(255, 255, 255, 0.9);
      font-size: 16px;
      position: relative;
      z-index: 1;
    }
    
    .content {
      padding: 48px 40px;
      background: white;
    }
    
    .greeting {
      font-size: 18px;
      font-weight: 600;
      color: #111827;
      margin-bottom: 16px;
    }
    
    .message {
      color: #6b7280;
      font-size: 15px;
      margin-bottom: 32px;
      line-height: 1.7;
    }
    
    .code-container {
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      border-radius: 20px;
      padding: 32px;
      text-align: center;
      margin: 32px 0;
      border: 2px solid #e2e8f0;
      position: relative;
      overflow: hidden;
    }
    
    .code-container::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 50%, #667eea 100%);
      background-size: 200% 100%;
      animation: shimmer 3s linear infinite;
    }
    
    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }
    
    .code-label {
      color: #6b7280;
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 16px;
    }
    
    .code {
      font-size: 48px;
      font-weight: 800;
      letter-spacing: 12px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      font-family: 'SF Mono', Monaco, 'Courier New', monospace;
      margin: 16px 0;
      user-select: all;
    }
    
    .code-hint {
      color: #9ca3af;
      font-size: 13px;
      margin-top: 12px;
    }
    
    .info-card {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      border-left: 4px solid #f59e0b;
      border-radius: 12px;
      padding: 20px;
      margin: 28px 0;
      display: flex;
      align-items: start;
      gap: 12px;
    }
    
    .info-icon {
      font-size: 20px;
      flex-shrink: 0;
      margin-top: 2px;
    }
    
    .info-content {
      flex: 1;
    }
    
    .info-title {
      font-weight: 700;
      color: #92400e;
      margin-bottom: 6px;
      font-size: 14px;
    }
    
    .info-text {
      color: #78350f;
      font-size: 14px;
      line-height: 1.6;
    }
    
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 16px 40px;
      border-radius: 12px;
      text-decoration: none;
      font-weight: 600;
      font-size: 15px;
      margin: 24px 0;
      transition: transform 0.2s, box-shadow 0.2s;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
    
    .cta-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
    }
    
    .divider {
      height: 1px;
      background: linear-gradient(90deg, transparent 0%, #e5e7eb 50%, transparent 100%);
      margin: 32px 0;
    }
    
    .signature {
      color: #6b7280;
      font-size: 14px;
      line-height: 1.7;
    }
    
    .signature-name {
      font-weight: 600;
      color: #111827;
      margin-top: 8px;
    }
    
    .footer {
      background: #f9fafb;
      padding: 32px 40px;
      text-align: center;
      border-top: 1px solid #e5e7eb;
    }
    
    .footer-text {
      color: #9ca3af;
      font-size: 13px;
      margin-bottom: 8px;
    }
    
    .footer-links {
      margin: 16px 0;
    }
    
    .footer-link {
      color: #6b7280;
      text-decoration: none;
      font-size: 13px;
      margin: 0 12px;
      transition: color 0.2s;
    }
    
    .footer-link:hover {
      color: #667eea;
    }
    
    .copyright {
      color: #d1d5db;
      font-size: 12px;
      margin-top: 16px;
    }
    
    .social-icons {
      margin: 20px 0;
      display: flex;
      justify-content: center;
      gap: 16px;
    }
    
    .social-icon {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #e5e7eb;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
      font-size: 16px;
      transition: all 0.2s;
    }
    
    .social-icon:hover {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      transform: translateY(-2px);
    }

    @media only screen and (max-width: 600px) {
      .email-wrapper { border-radius: 16px; }
      .header { padding: 32px 24px; }
      .content { padding: 32px 24px; }
      .footer { padding: 24px; }
      .code { font-size: 36px; letter-spacing: 8px; }
      .header h1 { font-size: 24px; }
    }
  </style>
</head>
<body>
  <div class="email-wrapper">
    <!-- Header -->
    <div class="header">
      <h1>Welcome to CTCL Training!</h1>
    </div>
    
    <!-- Main Content -->
    <div class="content">
      <div class="greeting">Hello ${name}! 👋</div>
      
      <p class="message">
        Thank you for joining the Cardinal Torch Company Limited Training Platform.
        To get started, please verify your email 
        address using the verification code below.
      </p>
      
      <!-- Verification Code -->
      <div class="code-container">
        <div class="code-label">Your Verification Code</div>
        <div class="code">${verificationCode}</div>
        <div class="code-hint">Click to select • Valid for 15 minutes</div>
      </div>
      
      <!-- Important Notice -->
      <div class="info-card">
        <div class="info-icon">⏱️</div>
        <div class="info-content">
          <div class="info-title">Important Security Notice</div>
          <div class="info-text">
            This verification code expires in <strong>15 minutes</strong>. 
            If you didn't create an account with us, please disregard this email. 
            Never share this code with anyone.
          </div>
        </div>
      </div>
      
      <div class="divider"></div>
      
      <!-- Signature -->
      <div class="signature">
        <p>Best regards,</p>
        <div class="signature-name">Cardinal Torch Company Limited<br>Human Resources Team</div>
      </div>
    </div>
    
    <!-- Footer -->
    <div class="footer">
      <p class="footer-text">
        This is an automated message. Please do not reply to this email.
      </p>
      
      <p class="copyright">
        © ${new Date().getFullYear()} Cardinal Torch Company Limited. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({
      success: true,
      message:
        "Account created! Please check your email for the verification code.",
      email: email, // Return email for verification page
    });
  } catch (error: any) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 },
    );
  }
}
