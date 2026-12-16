import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    model: {
      type: String,
      required: [true, 'Марка и модель обязательны'],
      trim: true,
    },
    details: {
      type: String,
      default: '',
      trim: true,
    },
    plate: {
      type: String,
      required: [true, 'Госномер обязателен'],
      trim: true,
    },
    owner: {
      type: String,
      required: [true, 'Владелец обязателен'],
      trim: true,
    },
    lastVisit: {
      type: String,
      default: () => new Date().toLocaleDateString('ru-RU'),
    },
    repairsCount: {
      type: Number,
      default: 1,
      min: 0,
    },
    status: {
      type: String,
      default: 'В сервисе',
      trim: true,
    },
    statusType: {
      type: String,
      enum: ['blue', 'orange', 'green', 'gray'],
      default: 'blue',
    },
  },
  {
    timestamps: true,
  }
);

vehicleSchema.index({ status: 1, createdAt: -1 });
vehicleSchema.index({ plate: 1 });

export const Vehicle = mongoose.model('Vehicle', vehicleSchema);
