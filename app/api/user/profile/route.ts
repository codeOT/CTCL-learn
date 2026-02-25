import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from '@/lib/mongodb';
import User from "@/models/User";
import UserScore from "@/models/UserScore";
import Training from "@/models/Training";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    // Get user from database
    const user = await User.findOne({ email: session.user.email });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Get all quiz results for this user with training details
    const quizResults = await UserScore.find({ userId: user._id })
      .populate('trainingId', 'title')
      .sort({ createdAt: -1 })
      .lean();

    // Transform quiz results
    const quizScores = quizResults.map((result: any) => {
      return {
        id: result._id.toString(),
        courseTitle: result.trainingId?.title || 'Unknown Course',
        score: result.score,
        total: result.total,
        percentage: result.percent,
        passed: result.passed,
        completedAt: result.createdAt.toISOString(),
        certificateSent: result.certificateSent || false,
      };
    });

    // Calculate stats
    const completedCourses = quizScores.filter(q => q.passed).length;
    const averageScore = quizScores.length > 0
      ? Math.round(quizScores.reduce((sum, q) => sum + q.percentage, 0) / quizScores.length)
      : 0;
    const certificatesEarned = quizScores.filter(q => q.passed).length;

    const stats = {
      totalCourses: quizScores.length,
      completedCourses,
      averageScore,
      certificatesEarned,
    };

    return NextResponse.json({
      quizScores,
      stats,
    });
  } catch (error) {
    console.error("Error fetching profile data:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile data" },
      { status: 500 }
    );
  }
}