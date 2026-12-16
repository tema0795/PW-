import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: [true, 'Номер заказа-наряда обязателен'],
      unique: true,
      trim: true,
    },
    client: {
      type: String,
      required: [true, 'Клиент обязателен'],
      trim: true,
    },
    car: {
      type: String,
      required: [true, 'Автомобиль обязателен'],
      trim: true,
    },
    service: {
      type: String,
      required: [true, 'Услуга обязательна'],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Сумма заказа обязательна'],
      min: 0,
    },
    status: {
      type: String,
      default: 'В работе',
      trim: true,
    },
    statusType: {
      type: String,
      enum: ['blue', 'orange', 'green', 'gray', 'red'],
      default: 'blue',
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
    paymentStatus: {
      type: String,
      enum: ['Оплачено', 'При выдаче', 'Ожидает'],
      default: 'Ожидает',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);
