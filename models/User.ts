import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    emailVerified: { 
      type: Boolean, default: false 
    },
    verificationCode: { 
      type: String 
    },
    verificationCodeExpiry: { 
      type: Date 
    },
  },
  {
    timestamps: true, 
  }
);

export default mongoose.models.User || mongoose.model('User', UserSchema);