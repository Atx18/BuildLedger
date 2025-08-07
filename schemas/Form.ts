import mongoose from 'mongoose';

const FieldSchema = {
  name: { type: String, required: true },
  label: { type: String, required: true },
  type: {
    type: String,
    required: true,
    enum: ['text', 'email', 'password', 'number', 'select', 'radio', 'checkbox', 'file']
  },
  options: [String], // Only for select, radio, checkbox
  required: { type: Boolean, default: false },
  minLength: Number,
  maxLength: Number,
  pattern: String,
  email: { type: Boolean, default: false },
  phone: { type: Boolean, default: false },
  defaultValue: mongoose.Schema.Types.Mixed
};

const FormSchemaDefinition = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  fields: [FieldSchema],
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft'
  },
  createdBy: { type: String, required: true }
}, { timestamps: true });

export const Form = mongoose.models.Form || mongoose.model('Form', FormSchemaDefinition);;
