import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Training from '@/models/Training';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import mongoose from 'mongoose';

interface Params {
  params: { id: string };
}

// GET single training by ID 
export async function GET(request: Request, { params }: Params) {
  try {
    await connectDB();

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid training ID' },
        { status: 400 }
      );
    }

    const training = await Training.findById(id).lean();

    if (!training) {
      return NextResponse.json(
        { error: 'Training not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        training: {
          ...training,
          _id: training._id.toString(),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching training:', error);
    return NextResponse.json(
      { error: 'Failed to fetch training' },
      { status: 500 }
    );
  }
}

// PUT update training by ID 
export async function PUT(request: Request, { params }: Params) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized: Admin access required' },
        { status: 403 }
      );
    }

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid training ID' },
        { status: 400 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        { error: 'Invalid JSON data provided' },
        { status: 400 }
      );
    }

    const training = await Training.findById(id);

    if (!training) {
      return NextResponse.json(
        { error: 'Training not found' },
        { status: 404 }
      );
    }

    // Build the update object — only update fields that are provided
    const updateData: any = {};

    if (body.title !== undefined)       updateData.title       = body.title.trim();
    if (body.description !== undefined) updateData.description = body.description.trim();
    if (body.department !== undefined)  updateData.department  = body.department.trim() || 'General';
    if (body.category !== undefined)    updateData.category    = body.category.trim();
    if (body.level !== undefined)       updateData.level       = body.level;
    if (body.duration !== undefined)    updateData.duration    = body.duration.trim() || '1h 0m';
    if (body.lectures !== undefined)    updateData.lectures    = Number(body.lectures) || 0;
    if (body.thumbnail !== undefined)   updateData.thumbnail   = body.thumbnail;
    if (body.pdfUrl !== undefined)      updateData.pdfUrl      = body.pdfUrl;
    if (body.mandatory !== undefined)   updateData.mandatory   = Boolean(body.mandatory);
    if (body.status !== undefined)      updateData.status      = body.status;
    if (body.quiz !== undefined)        updateData.quiz        = body.quiz;
    if (body.features !== undefined)    updateData.features    = body.features;
    if (body.tags !== undefined)        updateData.tags        = body.tags;
    if (body.instructor !== undefined)  updateData.instructor  = body.instructor;

    const updatedTraining = await Training.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    return NextResponse.json(
      {
        success: true,
        training: updatedTraining,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error updating training:', error);
    return NextResponse.json(
      {
        error: 'Failed to update training',
        details: error.message,
      },
      { status: 500 }
    );
  }
}

// ─── DELETE training by ID ───────────────────────────────────────────────────
export async function DELETE(request: Request, { params }: Params) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized: Admin access required' },
        { status: 403 }
      );
    }

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid training ID' },
        { status: 400 }
      );
    }

    const training = await Training.findByIdAndDelete(id);

    if (!training) {
      return NextResponse.json(
        { error: 'Training not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Training deleted successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting training:', error);
    return NextResponse.json(
      { error: 'Failed to delete training' },
      { status: 500 }
    );
  }
}