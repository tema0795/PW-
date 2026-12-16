import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    time: {
      type: String,
      required: [true, 'Время записи обязательно (например, 09:00)'],
      trim: true,
    },
    date: {
      type: String,
      default: () => new Date().toISOString().split('T')[0],
    },
    client: {
      type: String,
      required: [true, 'Имя клиента обязательно'],
      trim: true,
    },
    car: {
      type: String,
      required: [true, 'Автомобиль обязателен'],
      trim: true,
    },
    service: {
      type: String,
      required: [true, 'Наименование услуги обязательно'],
      trim: true,
    },
    master: {
      type: String,
      required: [true, 'Мастер обязателен'],
      trim: true,
    },
    status: {
      type: String,
      default: 'В работе',
      trim: true,
    },
    statusType: {
      type: String,
      enum: ['blue', 'orange', 'gray', 'green', 'red'],
      default: 'blue',
    },
  },
  {
    timestamps: true,
  }
);

appointmentSchema.index({ date: 1, time: 1 });
appointmentSchema.index({ time: 1, createdAt: -1 });

export const Appointment = mongoose.model('Appointment', appointmentSchema);
