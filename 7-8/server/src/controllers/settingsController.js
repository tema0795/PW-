import { Settings } from '../models/Settings.js';

export const getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({
        companyName: 'АвтоПрофи Сервис',
        phone: '+7 (495) 120-45-60',
        address: 'Москва, ул. Автозаводская, 18',
        scheduleWeekday: '08:00 — 20:00',
        scheduleWeekend: '09:00 — 18:00',
      });
    }
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create(req.body);
    } else {
      settings = await Settings.findByIdAndUpdate(settings._id, req.body, {
        new: true,
        runValidators: true,
      });
    }
    res.json(settings);
  } catch (error) {
    next(error);
  }
};
