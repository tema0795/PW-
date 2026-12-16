import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: [true, 'Номер заказа обязателен'],
      trim: true,
    },
    client: {
      type: String,
      required: [true, 'Клиент обязателен'],
      trim: true,
    },
    servicesCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    partsCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    total: {
      type: Number,
      required: [true, 'Итоговая сумма обязательна'],
      min: 0,
    },
    status: {
      type: String,
      default: 'Оплачено',
      trim: true,
    },
    statusType: {
      type: String,
      enum: ['green', 'blue', 'orange'],
      default: 'green',
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ status: 1, createdAt: -1 });
paymentSchema.index({ createdAt: -1 });

export const Payment = mongoose.model('Payment', paymentSchema);
