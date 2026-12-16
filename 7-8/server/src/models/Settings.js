import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      default: 'АвтоПрофи Сервис',
      trim: true,
    },
    phone: {
      type: String,
      default: '+7 (495) 120-45-60',
      trim: true,
    },
    address: {
      type: String,
      default: 'Москва, ул. Автозаводская, 18',
      trim: true,
    },
    scheduleWeekday: {
      type: String,
      default: '08:00 — 20:00',
      trim: true,
    },
    scheduleWeekend: {
      type: String,
      default: '09:00 — 18:00',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Settings = mongoose.model('Settings', settingsSchema);
