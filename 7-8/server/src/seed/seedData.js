import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Appointment } from '../models/Appointment.js';
import { Order } from '../models/Order.js';
import { Client } from '../models/Client.js';
import { Vehicle } from '../models/Vehicle.js';
import { Service } from '../models/Service.js';
import { Part } from '../models/Part.js';
import { Payment } from '../models/Payment.js';
import { Settings } from '../models/Settings.js';

dotenv.config();

export const seedInitialData = async () => {
  try {
    console.log('[Seed] Checking and seeding database...');

    // Seed Appointments
    const appointmentsCount = await Appointment.countDocuments();
    if (appointmentsCount === 0) {
      await Appointment.insertMany([
        {
          time: '09:00',
          client: 'Алексей Морозов',
          car: 'BMW X3 · А777МР',
          service: 'Плановое ТО',
          master: 'М. Соколов',
          status: 'В работе',
          statusType: 'blue',
        },
        {
          time: '10:30',
          client: 'Елена Волкова',
          car: 'Kia Rio · К812РА',
          service: 'Диагностика',
          master: 'А. Климов',
          status: 'Ожидает',
          statusType: 'orange',
        },
        {
          time: '12:00',
          client: 'Дмитрий Орлов',
          car: 'Audi A6 · Т091ХА',
          service: 'Замена колодок',
          master: 'М. Соколов',
          status: 'Запланирован',
          statusType: 'gray',
        },
        {
          time: '14:30',
          client: 'Мария Лебедева',
          car: 'Volvo XC60 · О437ВС',
          service: 'Ремонт подвески',
          master: 'И. Белов',
          status: 'Запланирован',
          statusType: 'gray',
        },
      ]);
      console.log('[Seed] Appointments seeded successfully');
    }

    // Seed Orders
    const ordersCount = await Order.countDocuments();
    if (ordersCount === 0) {
      await Order.insertMany([
        {
          orderNumber: 'ЗН-2481',
          client: 'Алексей Морозов',
          car: 'BMW X3 · А777МР',
          service: 'Плановое ТО',
          amount: 28400,
          status: 'В работе',
          statusType: 'blue',
          servicesCost: 12900,
          partsCost: 15500,
          paymentStatus: 'При выдаче',
        },
        {
          orderNumber: 'ЗН-2480',
          client: 'Елена Волкова',
          car: 'Kia Rio · К812РА',
          service: 'Диагностика',
          amount: 3500,
          status: 'Согласование',
          statusType: 'orange',
          servicesCost: 3500,
          partsCost: 0,
          paymentStatus: 'Ожидает',
        },
        {
          orderNumber: 'ЗН-2479',
          client: 'Николай Петров',
          car: 'Skoda Kodiaq · Е330КК',
          service: 'Ремонт двигателя',
          amount: 74900,
          status: 'Ожидает запчасть',
          statusType: 'orange',
          servicesCost: 45000,
          partsCost: 29900,
          paymentStatus: 'Ожидает',
        },
        {
          orderNumber: 'ЗН-2478',
          client: 'Ирина Соколова',
          car: 'Toyota Camry · М008АС',
          service: 'Замена масла',
          amount: 9800,
          status: 'Готов',
          statusType: 'green',
          servicesCost: 4400,
          partsCost: 5400,
          paymentStatus: 'Оплачено',
        },
        {
          orderNumber: 'ЗН-2477',
          client: 'Антон Жуков',
          car: 'Ford Focus · С441РН',
          service: 'Диагностика',
          amount: 2500,
          status: 'Архив',
          statusType: 'gray',
          servicesCost: 2500,
          partsCost: 0,
          paymentStatus: 'Оплачено',
        },
      ]);
      console.log('[Seed] Orders seeded successfully');
    }

    // Seed Clients
    const clientsCount = await Client.countDocuments();
    if (clientsCount === 0) {
      await Client.insertMany([
        {
          initials: 'АМ',
          name: 'Алексей Морозов',
          subtitle: 'Клиент с 2021 года',
          phone: '+7 999 123-45-67',
          car: 'BMW X3 · А777МР',
          visitsCount: 8,
          lastVisit: '18 июня 2024',
        },
        {
          initials: 'ЕВ',
          name: 'Елена Волкова',
          subtitle: 'Клиент с 2023 года',
          phone: '+7 916 842-10-04',
          car: 'Kia Rio · К812РА',
          visitsCount: 3,
          lastVisit: '18 июня 2024',
        },
        {
          initials: 'НП',
          name: 'Николай Петров',
          subtitle: 'Клиент с 2020 года',
          phone: '+7 903 336-71-82',
          car: 'Skoda Kodiaq · Е330КК',
          visitsCount: 12,
          lastVisit: '17 июня 2024',
        },
        {
          initials: 'ИС',
          name: 'Ирина Соколова',
          subtitle: 'Клиент с 2022 года',
          phone: '+7 985 417-29-11',
          car: 'Toyota Camry · М008АС',
          visitsCount: 6,
          lastVisit: '17 июня 2024',
        },
      ]);
      console.log('[Seed] Clients seeded successfully');
    }

    // Seed Vehicles
    const vehiclesCount = await Vehicle.countDocuments();
    if (vehiclesCount === 0) {
      await Vehicle.insertMany([
        {
          model: 'BMW X3 xDrive20d',
          details: '2020 · Дизель · 84 200 км',
          plate: 'А777МР 77',
          owner: 'Алексей Морозов',
          lastVisit: '18.06.2024',
          repairsCount: 8,
          status: 'В сервисе',
          statusType: 'blue',
        },
        {
          model: 'Kia Rio',
          details: '2019 · Бензин · 112 480 км',
          plate: 'К812РА 799',
          owner: 'Елена Волкова',
          lastVisit: '18.06.2024',
          repairsCount: 3,
          status: 'В сервисе',
          statusType: 'blue',
        },
        {
          model: 'Skoda Kodiaq',
          details: '2021 · Бензин · 56 100 км',
          plate: 'Е330КК 77',
          owner: 'Николай Петров',
          lastVisit: '17.06.2024',
          repairsCount: 12,
          status: 'Ожидает',
          statusType: 'orange',
        },
        {
          model: 'Toyota Camry',
          details: '2018 · Бензин · 138 700 км',
          plate: 'М008АС 99',
          owner: 'Ирина Соколова',
          lastVisit: '17.06.2024',
          repairsCount: 6,
          status: 'Готов',
          statusType: 'green',
        },
      ]);
      console.log('[Seed] Vehicles seeded successfully');
    }

    // Seed Services
    const servicesCount = await Service.countDocuments();
    if (servicesCount === 0) {
      await Service.insertMany([
        {
          name: 'Замена моторного масла',
          category: 'ТО',
          normHours: 0.7,
          price: 2500,
          status: 'Активна',
          statusType: 'green',
        },
        {
          name: 'Диагностика ходовой',
          category: 'Диагностика',
          normHours: 1.0,
          price: 3500,
          status: 'Активна',
          statusType: 'green',
        },
        {
          name: 'Замена тормозных колодок',
          category: 'Тормозная система',
          normHours: 1.5,
          price: 5900,
          status: 'Активна',
          statusType: 'green',
        },
        {
          name: 'Ремонт рулевой рейки',
          category: 'Рулевое управление',
          normHours: 5.0,
          price: 18000,
          status: 'Архив',
          statusType: 'gray',
        },
      ]);
      console.log('[Seed] Services seeded successfully');
    }

    // Seed Parts
    const partsCount = await Part.countDocuments();
    if (partsCount === 0) {
      await Part.insertMany([
        {
          article: 'OF-2018',
          name: 'Фильтр масляный',
          brand: 'MANN',
          quantity: 24,
          unit: 'шт.',
          price: 1250,
          status: 'В наличии',
          statusType: 'green',
        },
        {
          article: 'BP-4471',
          name: 'Колодки тормозные передние',
          brand: 'Brembo',
          quantity: 3,
          unit: 'компл.',
          price: 8900,
          status: 'Заканчивается',
          statusType: 'orange',
        },
        {
          article: 'OL-5W30-4',
          name: 'Масло моторное 5W-30, 4 л',
          brand: 'Castrol',
          quantity: 18,
          unit: 'шт.',
          price: 5400,
          status: 'В наличии',
          statusType: 'green',
        },
        {
          article: 'SR-0182',
          name: 'Рулевая тяга',
          brand: 'Lemförder',
          quantity: 0,
          unit: 'шт.',
          price: 4800,
          status: 'Нет в наличии',
          statusType: 'red',
        },
      ]);
      console.log('[Seed] Parts seeded successfully');
    }

    // Seed Payments
    const paymentsCount = await Payment.countDocuments();
    if (paymentsCount === 0) {
      await Payment.insertMany([
        {
          orderNumber: 'ЗН-2478',
          client: 'Ирина Соколова',
          servicesCost: 4400,
          partsCost: 5400,
          total: 9800,
          status: 'Оплачено',
          statusType: 'green',
        },
        {
          orderNumber: 'ЗН-2481',
          client: 'Алексей Морозов',
          servicesCost: 12900,
          partsCost: 15500,
          total: 28400,
          status: 'При выдаче',
          statusType: 'blue',
        },
        {
          orderNumber: 'ЗН-2480',
          client: 'Елена Волкова',
          servicesCost: 3500,
          partsCost: 0,
          total: 3500,
          status: 'Ожидает',
          statusType: 'orange',
        },
      ]);
      console.log('[Seed] Payments seeded successfully');
    }

    // Seed Settings
    const settingsCount = await Settings.countDocuments();
    if (settingsCount === 0) {
      await Settings.create({
        companyName: 'АвтоПрофи Сервис',
        phone: '+7 (495) 120-45-60',
        address: 'Москва, ул. Автозаводская, 18',
        scheduleWeekday: '08:00 — 20:00',
        scheduleWeekend: '09:00 — 18:00',
      });
      console.log('[Seed] Settings seeded successfully');
    }

    console.log('[Seed] Database initialization complete!');
  } catch (error) {
    console.error('[Seed] Error seeding data:', error);
  }
};

// If run directly:
if (process.argv[1]?.endsWith('seedData.js')) {
  mongoose
    .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/autoprofi')
    .then(async () => {
      await seedInitialData();
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
