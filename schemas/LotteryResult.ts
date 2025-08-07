
import mongoose, { Schema, Document } from 'mongoose';

export interface ILotteryResult extends Document {
  applicationId: string;
  lotteryConfigId: string;
  state: 'Win' | 'Loss';
  lotteryRank: number;
  unitId?: string;
  allocationState: 'accept' | 'temporaryHold' | 'reject' | 'waitlist'; // 'waitlist' is used for losses
}

const LotteryResultSchema: Schema = new Schema({
  applicationId: { type: String, required: true,index:true },
  lotteryConfigId: { type: String, required: true, ref: 'LotteryConfig',index:true },

  state: {
    type: String,
    enum: ['Win', 'Loss'],
    required: true,
    index:true
  },

  lotteryRank: { type: Number, required: true },

  unitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Unit' }, // Only applicable if state is "Win"
  score: { type: Number, required: true}, // Score of the applicant, used for sorting and ranking
  triggerNumber: { type: Number, required: true},
  allocationState: {
    type: String,
    enum: ['accept', 'temporaryHold', 'reject', 'waitlist'], // 'waitlist' is used for losses
    required: true,
    index:true
  },
},{ timestamps: true }); //  automatic createdAt & updatedAt

export const LotteryResult = mongoose.models.LotteryResult || mongoose.model<ILotteryResult>('LotteryResult', LotteryResultSchema);
