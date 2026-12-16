import mongoose from 'mongoose';
import { computePartStatus } from '../utils/helpers.js';

const partSchema = new mongoose.Schema(
  {
    article: {
      type: String,
      required: [true, 'Артикул запчасти обязателен'],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Наименование запчасти обязательно'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Бренд обязателен'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Количество обязательно'],
      default: 0,
      min: 0,
    },
    unit: {
      type: String,
      default: 'шт.',
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Цена обязательна'],
      min: 0,
    },
    status: {
      type: String,
      default: 'В наличии',
      trim: true,
    },
    statusType: {
      type: String,
      enum: ['green', 'orange', 'red'],
      default: 'green',
    },
  },
  {
    timestamps: true,
  }
);

partSchema.index({ name: 1 });
partSchema.index({ status: 1, quantity: 1 });

// Auto-compute status based on quantity
partSchema.pre('save', function (next) {
  const { status, statusType } = computePartStatus(this.quantity);
  this.status = status;
  this.statusType = statusType;
  next();
});

partSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update && update.quantity !== undefined) {
    const { status, statusType } = computePartStatus(update.quantity);
    update.status = status;
    update.statusType = statusType;
  }
  next();
});

export const Part = mongoose.model('Part', partSchema);
