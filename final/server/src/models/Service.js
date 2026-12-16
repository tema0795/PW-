import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Наименование работы обязательно'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Категория обязательна'],
      trim: true,
    },
    normHours: {
      type: Number,
      required: [true, 'Нормо-часы обязательны'],
      min: 0,
      default: 1.0,
    },
    price: {
      type: Number,
      required: [true, 'Стоимость обязательна'],
      min: 0,
    },
    status: {
      type: String,
      default: 'Активна',
      trim: true,
    },
    statusType: {
      type: String,
      enum: ['green', 'gray'],
      default: 'green',
    },
  },
  {
    timestamps: true,
  }
);

serviceSchema.index({ category: 1, name: 1 });

export const Service = mongoose.model('Service', serviceSchema);
