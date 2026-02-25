import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from '@/lib/mongodb';
import User from "@/models/User";
import Training from "@/models/Training";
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

    const { trainingId, score, total } = await request.json();

    // Validate inputs
    if (!trainingId || score === undefined || total === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (score < 0 || total <= 0 || score > total) {
      return NextResponse.json(
        { error: "Invalid score values" },
        { status: 400 }
      );
    }

    await connectDB();

    // Get user
    const user = await User.findOne({ email: session.user.email });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Verify training exists
    const training = await Training.findById(trainingId);

    if (!training) {
      return NextResponse.json(
        { error: "Training not found" },
        { status: 404 }
      );
    }

    // Calculate percentage
    const percentage = Math.round((score / total) * 100);
    const passed = percentage >= 80;

    // Check if user already has a score for this training
    const existingScore = await UserScore.findOne({
      userId: user._id,
      trainingId,
    });

    let quizResult;

    if (existingScore) {
      // Update existing score if new score is better
      if (percentage > existingScore.percent) {
        existingScore.score = score;
        existingScore.total = total;
        existingScore.percent = percentage;
        existingScore.passed = passed;
        existingScore.certificateSent = false; // Reset certificate sent status
        quizResult = await existingScore.save();
      } else {
        quizResult = existingScore;
      }
    } else {
      // Create new score entry
      quizResult = await UserScore.create({
        userId: user._id,
        trainingId,
        score,
        total,
        percent: percentage,
        passed,
        certificateSent: false,
      });
    }

    return NextResponse.json({
      success: true,
      result: {
        id: quizResult._id.toString(),
        score,
        total,
        percentage,
        passed,
        message: passed 
          ? "Congratulations! You passed the quiz." 
          : "You did not pass. Please try again.",
      },
    });
  } catch (error: any) {
    console.error("Error saving quiz result:", error);
    
    // Handle duplicate key error (unique index constraint)
    if (error.code === 11000) {
      return NextResponse.json(
        { error: "Quiz result already exists for this training" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Failed to save quiz result" },
      { status: 500 }
    );
  }
}