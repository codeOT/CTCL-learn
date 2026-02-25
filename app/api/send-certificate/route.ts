import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { generateCertificate } from "@/utils/generateCertificate";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from '@/lib/mongodb';
import User from "@/models/User";
import UserScore from "@/models/UserScore";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { studentName, studentEmail, courseTitle, score, total, quizResultId } = await request.json();

    // Validate inputs
    if (!studentName || !studentEmail || !courseTitle || score === undefined || total === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if passed (80% or higher)
    const percentage = (score / total) * 100;
    if (percentage < 80) {
      return NextResponse.json(
        { error: "Certificate only available for passing scores (80% or higher)" },
        { status: 400 }
      );
    }

    // Generate certificate PDF using pdf-lib (works on Vercel!)
    const certificateBuffer = await generateCertificate({
      studentName,
      courseTitle,
      score,
      total
    });

    // Setup email transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    // Send email with certificate
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: studentEmail,
      subject: `🎓 Certificate of Completion - ${courseTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f8f9fa; padding: 30px; }
            .score-box { background: white; border-left: 4px solid #059669; padding: 15px; margin: 20px 0; }
            .footer { background: #e5e7eb; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; font-size: 14px; color: #6b7280; }
            .congrats { font-size: 24px; font-weight: bold; color: #059669; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎓 Congratulations!</h1>
            </div>
            
            <div class="content">
              <p class="congrats">You've Successfully Completed the Course!</p>
              
              <p>Dear ${studentName},</p>
              
              <p>We are pleased to inform you that you have successfully completed <strong>${courseTitle}</strong>.</p>
              
              <div class="score-box">
                <h3 style="margin-top: 0;">Your Results:</h3>
                <p><strong>Score:</strong> ${score} out of ${total} (${percentage.toFixed(1)}%)</p>
                <p><strong>Status:</strong> <span style="color: #059669; font-weight: bold;">✓ PASSED</span></p>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              
              <p>Your certificate of completion is attached to this email. You can download, print, or share it as needed.</p>
              
              <p>This certificate validates your achievement.</p>
              
              <p>Keep up the excellent work and continue your learning journey!</p>
              
              <p>Best regards,<br>
              <strong>Cardinal Torch Human Resources</strong></p>
            </div>
            
            <div class="footer">
              <p>This is an automated message. Please do not reply to this email.</p>
              <p>© ${new Date().getFullYear()} Cardinal Torch Company Training Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      attachments: [
        {
          filename: `Certificate_${studentName.replace(/\s+/g, "_")}.pdf`,
          content: certificateBuffer,
          contentType: "application/pdf",
        },
      ],
    };

    await transporter.sendMail(mailOptions);

    // Mark certificate as sent in database if quizResultId is provided
    if (quizResultId) {
      await connectDB();
      
      const user = await User.findOne({ email: session.user.email });

      if (user) {
        await UserScore.findByIdAndUpdate(quizResultId, {
          certificateSent: true,
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Certificate sent successfully",
    });
  } catch (error: any) {
    console.error("Error sending certificate:", error);
    return NextResponse.json(
      { error: error.message || "Failed to send certificate" },
      { status: 500 }
    );
  }
}