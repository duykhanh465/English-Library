import mongoose from 'mongoose';

const wordSchema = new mongoose.Schema(
  {
    term: {
      type: String,
      required: true,
      trim: true,
    },
    meaning: {
      type: String,
      required: true,
      trim: true,
    },
    example: {
      type: String,
      default: '',
      trim: true,
    },
    phonetic: {
      type: String,
      default: '',
      trim: true,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

wordSchema.index({ term: 'text', meaning: 'text', example: 'text' });

export default mongoose.model('Word', wordSchema);
