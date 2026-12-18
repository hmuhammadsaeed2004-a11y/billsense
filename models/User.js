import mongoose from 'mongoose';
import { DEFAULT_APPLIANCES } from '@/lib/tariff';

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: false,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
      index: true,
    },
    googleId: {
      type: String,
      sparse: true,
      index: true,
    },
    provider: {
      type: String,
      trim: true,
      default: 'LESCO',
    },
    city: {
      type: String,
      trim: true,
      default: 'Lahore',
    },
    meterNumber: {
      type: String,
      trim: true,
      default: '',
    },
    language: {
      type: String,
      enum: ['en', 'ur'],
      default: 'en',
    },
    appliances: {
      type: [String],
      default: () => [...DEFAULT_APPLIANCES],
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.models.User || mongoose.model('User', UserSchema);

export default User;
