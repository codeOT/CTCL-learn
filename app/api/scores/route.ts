import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/mongodb';
import UserScore from '@/models/UserScore';
import { requireAdmin, requireAuth } from '@/lib/auth-helpers';

export async function POST(request: Request) {
  try {
    const session = await requireAuth();

    // Admin accounts in this project are env-based and don't map to a DB user.
    if (session.user.role === 'admin') {
      return NextResponse.json({ error: 'Admins cannot submit quiz scores' }, { status: 400 });
    }

    await connectDB();

    const body = await request.json();
    const trainingId = body.trainingId as string;
    const score = Number(body.score);
    const total = Number(body.total);

    if (!trainingId || !mongoose.Types.ObjectId.isValid(trainingId)) {
      return NextResponse.json({ error: 'Invalid trainingId' }, { status: 400 });
    }

    if (!Number.isFinite(score) || !Number.isFinite(total) || score < 0 || total <= 0) {
      return NextResponse.json({ error: 'Invalid score/total' }, { status: 400 });
    }

    const percent = Math.round((score / total) * 100);
    const passed = percent >= 70;

    const saved = await UserScore.findOneAndUpdate(
      { userId: session.user.id, trainingId },
      { score, total, percent, passed },
      { upsert: true, new: true, runValidators: true }
    );

    return NextResponse.json({ success: true, score: saved }, { status: 200 });
  } catch (error: any) {
    const msg = error?.message || 'Failed to submit score';
    const status = msg === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const scores = await UserScore.find({})
      .populate('userId', 'name email')
      .populate('trainingId', 'title')
      .sort({ updatedAt: -1 })
      .lean();

    const formatted = scores.map((s: any) => ({
      _id: s._id?.toString(),
      user: s.userId
        ? { _id: s.userId._id?.toString(), name: s.userId.name, email: s.userId.email }
        : null,
      training: s.trainingId
        ? { _id: s.trainingId._id?.toString(), title: s.trainingId.title }
        : null,
      score: s.score,
      total: s.total,
      percent: s.percent,
      passed: s.passed,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    }));

    return NextResponse.json({ success: true, scores: formatted }, { status: 200 });
  } catch (error: any) {
    const msg = error?.message || 'Failed to fetch scores';
    const status = msg.includes('Admin') ? 403 : msg === 'Unauthorized' ? 401 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}
