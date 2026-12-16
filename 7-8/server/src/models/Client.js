import mongoose from 'mongoose';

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

// Auto-generate initials if not provided
clientSchema.pre('save', function (next) {
  if (!this.initials && this.name) {
    const parts = this.name.trim().split(/\s+/);
    this.initials = parts.map((p) => p[0].toUpperCase()).slice(0, 2).join('');
  }
  next();
});

export const Client = mongoose.model('Client', clientSchema);
