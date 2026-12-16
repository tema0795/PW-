import { Appointment } from '../models/Appointment.js';
import { buildSearchFilter, pickFields, resolveStatusType } from '../utils/helpers.js';

const STATUS_TYPE_MAP = {
  'В работе': 'blue',
  Ожидает: 'orange',
  Запланирован: 'gray',
  Готов: 'green',
  Отменен: 'red',
};

const ALLOWED_FIELDS = ['time', 'date', 'client', 'car', 'service', 'master', 'status', 'statusType'];

export const getAppointments = async (req, res, next) => {
  try {
    const { search, date } = req.query;
    const filter = {};

    if (date) {
      filter.date = String(date);
    }

    const searchOr = buildSearchFilter(search, ['client', 'car', 'service', 'master']);
    if (searchOr) {
      filter.$or = searchOr;
    }

    const appointments = await Appointment.find(filter)
      .sort({ time: 1, createdAt: -1 })
      .lean();
    res.json(appointments);
  } catch (error) {
    next(error);
  }
};

export const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id).lean();
    if (!appointment) {
      return res.status(404).json({ error: 'Запись не найдена' });
    }
    res.json(appointment);
  } catch (error) {
    next(error);
  }
};

export const createAppointment = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    const status = payload.status || 'В работе';
    const newAppointment = await Appointment.create({
      ...payload,
      status,
      statusType: payload.statusType || resolveStatusType(status, STATUS_TYPE_MAP, 'blue'),
      date: payload.date || new Date().toISOString().split('T')[0],
    });
    res.status(201).json(newAppointment);
  } catch (error) {
    next(error);
  }
};

export const updateAppointment = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    if (payload.status && !payload.statusType) {
      payload.statusType = resolveStatusType(payload.status, STATUS_TYPE_MAP, 'blue');
    }

    const updated = await Appointment.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) {
      return res.status(404).json({ error: 'Запись не найдена' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteAppointment = async (req, res, next) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Запись не найдена' });
    }
    res.json({ message: 'Запись успешно удалена' });
  } catch (error) {
    next(error);
  }
};
