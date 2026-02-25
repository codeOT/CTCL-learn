import mongoose, { Document, Model, Schema } from 'mongoose';

export type TrainingStatus = 'Draft';
export type CourseLevel =  'All Levels';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface ITraining extends Document {
  title: string;
  department: string;
  lectures: number;
  mandatory: boolean;
  status: TrainingStatus;
  thumbnail: string;
  description: string;
  duration: string;
  level: CourseLevel;
  category: string;
  quiz?: QuizQuestion[];
  pdfUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuizQuestionSchema = new Schema({
  id: { type: String, required: true },
  question: { type: String, required: true },
  options: [{ type: String }],
  correctAnswer: { type: Number, required: true },
});

const TrainingSchema = new Schema<ITraining>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    department: {
      type: String,
      default: 'General',
      trim: true,
    },
    lectures: {
      type: Number,
      default: 0,
    },
    mandatory: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['Published', 'Draft'],
      default: 'Draft',
    },
    thumbnail: {
      type: String,
      required: [true, 'Thumbnail is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    duration: {
      type: String,
      default: '1h 0m',
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels'],
      default: 'All Levels',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
    },
    quiz: [QuizQuestionSchema],
    pdfUrl: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent model recompilation in development
const Training: Model<ITraining> = 
  mongoose.models.Training || mongoose.model<ITraining>('Training', TrainingSchema);

export default Training;
