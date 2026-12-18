import mongoose from 'mongoose';

const ApplianceTipSchema = new mongoose.Schema(
  {
    appliance: { type: String, required: true, trim: true },
    action: { type: String, required: true, trim: true },
    estimatedKwhSaved: { type: Number, required: true, min: 0 },
    estimatedRsSaved: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const HistoryComparisonSchema = new mongoose.Schema(
  {
    comparedToMonth: { type: String, default: null },
    unitsDelta: { type: Number, default: null },
    percentChange: { type: Number, default: null },
    insight: { type: String, required: true },
  },
  { _id: false }
);

const FeedbackSchema = new mongoose.Schema(
  {
    accurate: { type: Boolean, default: null },
    comment: { type: String, default: '', trim: true },
    submittedAt: { type: Date, default: null },
  },
  { _id: false }
);

const BillSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    billingMonth: {
      type: String,
      required: true,
      trim: true,
    },
    provider: {
      type: String,
      required: true,
      trim: true,
    },
    unitsConsumed: {
      type: Number,
      required: true,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    peakUnits: {
      type: Number,
      default: 0,
      min: 0,
    },
    offPeakUnits: {
      type: Number,
      default: 0,
      min: 0,
    },
    slabStatus: {
      type: String,
      enum: ['Safe', 'Near Limit', 'Crossed'],
      required: true,
    },
    unitsRemainingBefore200: {
      type: Number,
      required: true,
      min: 0,
    },
    summary: {
      type: String,
      required: true,
    },
    slabWarning: {
      type: String,
      required: true,
    },
    historyComparison: {
      type: HistoryComparisonSchema,
      required: true,
    },
    appliancePlan: {
      type: [ApplianceTipSchema],
      default: [],
    },
    aiModel: {
      type: String,
      required: true,
    },
    analysisLanguage: {
      type: String,
      enum: ['en', 'ur'],
      default: 'en',
    },
    inputType: {
      type: String,
      enum: ['image', 'text'],
      default: 'image',
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    feedback: {
      type: FeedbackSchema,
      default: () => ({ accurate: null, comment: '', submittedAt: null }),
    },
  },
  {
    timestamps: true,
  }
);

BillSchema.index({ userId: 1, createdAt: -1 });
BillSchema.index({ userId: 1, slabStatus: 1 });

const Bill = mongoose.models.Bill || mongoose.model('Bill', BillSchema);

export default Bill;
