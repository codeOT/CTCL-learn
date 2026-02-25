import { notFound } from "next/navigation";
import CourseDetails from "@/components/courses/CourseDetails";
import connectDB from '@/lib/mongodb';
import Training from '@/models/Training';
import mongoose from 'mongoose';

type CoursePageProps = {
  params: {
    id: string;
  };
};

export async function generateStaticParams() {
  try {
    await connectDB();
    const courses = await Training.find({ status: 'Published' }).select('_id').lean();
    
    return courses.map(course => ({
      id: course._id.toString()
    }));
  } catch (error) {
    console.error('Error generating static params:', error);
    return [];
  }
}

export default async function CoursePage({ params }: CoursePageProps) {
  try {
    // Validate if the id is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      notFound();
    }

    await connectDB();
    
    // Fetch the course from MongoDB using _id with .lean() for plain objects
    const course = await Training.findOne({ 
      _id: params.id,
      status: 'Published' 
    }).lean();
    
    if (!course) {
      notFound();
    }
    
    // Convert MongoDB document to plain serializable object
    const courseData = {
      ...course,
      _id: course._id.toString(),
      // Properly serialize quiz questions
      quiz: course.quiz?.map((q: any) => ({
        id: q._id?.toString() || q.id || Math.random().toString(),
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
      })) || [],
      // Ensure other fields are serializable
      createdAt: course.createdAt?.toString(),
      updatedAt: course.updatedAt?.toString(),
    };
    
    return <CourseDetails course={courseData} />;
  } catch (error) {
    console.error('Error fetching course:', error);
    notFound();
  }
}

// Generate metadata for SEO
export async function generateMetadata({ params }: CoursePageProps) {
  try {
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return {
        title: 'Course Not Found',
      };
    }

    await connectDB();
    const course = await Training.findOne({ 
      _id: params.id,
      status: 'Published' 
    }).lean();
    
    if (!course) {
      return {
        title: 'Course Not Found',
      };
    }
    
    return {
      title: `${course.title} | Cardinal Torch Company Limited Training Platform`,
      description: course.description || 'A comprehensive learning management system for Cardinal Torch Company Limited',
      openGraph: {
        title: course.title,
        description: course.description || 'A comprehensive learning management system for Cardinal Torch Company Limited',
        images: course.thumbnail ? [course.thumbnail] : [],
      },
    };
  } catch (error) {
    return {
      title: 'Course',
    };
  }
}