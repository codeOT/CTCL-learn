import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Training from '@/models/Training';
import QuizResult from "@/models/UserScore";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import mongoose from 'mongoose';

export async function GET(request: Request) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    let query: any = {};
    
    if (status) {
      query.status = status;
    }
    
    if (category) {
      query.category = category;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const trainings = await Training.find(query).sort({ createdAt: -1 }).lean();

    // Convert trainings to plain objects with string IDs
    const trainingsWithStatus = trainings.map((training) => {
      const plainTraining = {
        ...training,
        _id: training._id.toString(),
        isCompleted: false, 
      };

      return plainTraining;
    });

    // For valid users, check completion status
    if (session?.user?.id && mongoose.Types.ObjectId.isValid(session.user.id)) {
      try {
        const completedQuizzes = await QuizResult.find({
          userId: session.user.id,
          passed: true,
        }).lean();

        const completedTrainingIds = new Set(
          completedQuizzes.map((quiz) => quiz.trainingId?.toString())
        );

        // Update isCompleted for completed trainings
        trainingsWithStatus.forEach((training) => {
          training.isCompleted = completedTrainingIds.has(training._id);
        });
      } catch (error) {
        console.error("Error fetching quiz results:", error);
        // Already defaulted to false, so no action needed
      }
    }

    return NextResponse.json(
      {
        success: true,
        trainings: trainingsWithStatus,
        count: trainingsWithStatus.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching trainings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trainings' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();

    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return NextResponse.json(
        { error: 'Invalid JSON data provided' },
        { status: 400 }
      );
    }

    if (!body.title || !body.description || !body.thumbnail || !body.category) {
      return NextResponse.json(
        { error: 'Missing required fields: title, description, thumbnail, and category are required' },
        { status: 400 }
      );
    }

    const trainingData = {
      title: body.title.trim(),
      description: body.description.trim(),
      department: body.department?.trim() || 'General',
      category: body.category.trim(),
      level: body.level || 'All Levels',
      duration: body.duration?.trim() || '1h 0m',
      lectures: Number(body.lectures) || 0,
      thumbnail: body.thumbnail.trim(),
      videoUrl: body.videoUrl?.trim() || '',
      pdfUrl: body.pdfUrl?.trim() || '',
      mandatory: Boolean(body.mandatory),
      status: body.status || 'Draft',
      features: body.features || [],
      curriculum: body.curriculum || [],
      tags: body.tags || [],
      quiz: body.quiz || [],
      instructor: body.instructor || {
        name: 'HR Training Team',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a',
        bio: 'Dedicated to employee development and training.',
      },
    };

    const training = await Training.create(trainingData);

    return NextResponse.json(
      {
        success: true,
        training,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating training:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create training',
        details: error.message 
      },
      { status: 500 }
    );
  }
}