import { Appointment } from '../models/Appointment.js';

export const getAppointments = async (req, res, next) => {
  try {
    const { search, date } = req.query;
    const filter = {};

    if (date) {
      filter.date = date;
    }

    if (search) {
      filter.$or = [
        { client: { $regex: search, $options: 'i' } },
        { car: { $regex: search, $options: 'i' } },
        { service: { $regex: search, $options: 'i' } },
        { master: { $regex: search, $options: 'i' } },
      ];
    }

    const appointments = await Appointment.find(filter).sort({ time: 1, createdAt: -1 });
    res.json(appointments);
  } catch (error) {
    next(error);
  }
};

export const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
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
    const { time, client, car, service, master, status, statusType, date } = req.body;
    const newAppointment = await Appointment.create({
      time,
      client,
      car,
      service,
      master,
      status: status || 'В работе',
      statusType: statusType || 'blue',
      date: date || new Date().toISOString().split('T')[0],
    });
    res.status(201).json(newAppointment);
  } catch (error) {
    next(error);
  }
};

export const updateAppointment = async (req, res, next) => {
  try {
    const updated = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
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
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Запись не найдена' });
    }
    res.json({ message: 'Запись успешно удалена' });
  } catch (error) {
    next(error);
  }
};
