import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IUserScore extends Document {
  userId: mongoose.Types.ObjectId;
  trainingId: mongoose.Types.ObjectId;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  createdAt: Date;
  updatedAt: Date;
  certificateSent: boolean;

}

const UserScoreSchema = new Schema<IUserScore>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    trainingId: {
      type: Schema.Types.ObjectId,
      ref: 'Training',
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    percent: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    passed: {
      type: Boolean,
      default: false,
    },
    certificateSent: {  
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

UserScoreSchema.index({ userId: 1, trainingId: 1 }, { unique: true });

// Prevent model recompilation in development
const UserScore: Model<IUserScore> =
  mongoose.models.UserScore || mongoose.model<IUserScore>('UserScore', UserScoreSchema);

export default UserScore;
