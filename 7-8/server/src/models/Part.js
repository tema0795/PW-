import mongoose from 'mongoose';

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

// Auto-compute status based on quantity
partSchema.pre('save', function (next) {
  if (this.quantity <= 0) {
    this.status = 'Нет в наличии';
    this.statusType = 'red';
  } else if (this.quantity <= 5) {
    this.status = 'Заканчивается';
    this.statusType = 'orange';
  } else {
    this.status = 'В наличии';
    this.statusType = 'green';
  }
  next();
});

export const Part = mongoose.model('Part', partSchema);
