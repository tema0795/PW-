import { Settings } from '../models/Settings.js';
import { pickFields } from '../utils/helpers.js';

const ALLOWED_FIELDS = ['companyName', 'phone', 'address', 'scheduleWeekday', 'scheduleWeekend'];

export const getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne().lean();
    if (!settings) {
      const created = await Settings.create({
        companyName: 'АвтоПрофи Сервис',
        phone: '+7 (495) 120-45-60',
        address: 'Москва, ул. Автозаводская, 18',
        scheduleWeekday: '08:00 — 20:00',
        scheduleWeekend: '09:00 — 18:00',
      });
      settings = created.toObject();
    }
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    let settings = await Settings.findOne().lean();
    if (!settings) {
      settings = await Settings.create(payload);
    } else {
      settings = await Settings.findByIdAndUpdate(settings._id, payload, {
        new: true,
        runValidators: true,
      }).lean();
    }
    res.json(settings);
  } catch (error) {
    next(error);
  }
};
