import mongoose from 'mongoose';
import { generateInitials } from '../utils/helpers.js';

const clientSchema = new mongoose.Schema(
  {
    initials: {
      type: String,
      default: '',
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'ФИО клиента обязательно'],
      trim: true,
    },
    subtitle: {
      type: String,
      default: 'Новый клиент',
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Телефон клиента обязателен'],
      trim: true,
    },
    car: {
      type: String,
      default: '',
      trim: true,
    },
    visitsCount: {
      type: Number,
      default: 1,
      min: 0,
    },
    lastVisit: {
      type: String,
      default: () => new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
    },
  },
  {
    timestamps: true,
  }
);

clientSchema.index({ createdAt: -1 });
clientSchema.index({ name: 1 });

// Auto-generate initials if not provided
clientSchema.pre('save', function (next) {
  if (!this.initials && this.name) {
    this.initials = generateInitials(this.name);
  }
  next();
});

export const Client = mongoose.model('Client', clientSchema);
