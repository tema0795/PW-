import { Vehicle } from '../models/Vehicle.js';

export const getVehicles = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (status && status !== 'Все автомобили' && status !== 'Все') {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { model: { $regex: search, $options: 'i' } },
        { plate: { $regex: search, $options: 'i' } },
        { owner: { $regex: search, $options: 'i' } },
      ];
    }

    const vehicles = await Vehicle.find(filter).sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    next(error);
  }
};

export const getVehicleById = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ error: 'Автомобиль не найден' });
    }
    res.json(vehicle);
  } catch (error) {
    next(error);
  }
};

export const createVehicle = async (req, res, next) => {
  try {
    const statusTypeMap = {
      'В сервисе': 'blue',
      Ожидает: 'orange',
      Готов: 'green',
    };

    const newVehicle = await Vehicle.create({
      ...req.body,
      statusType: req.body.statusType || statusTypeMap[req.body.status] || 'blue',
    });

    res.status(201).json(newVehicle);
  } catch (error) {
    next(error);
  }
};

export const updateVehicle = async (req, res, next) => {
  try {
    const updated = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ error: 'Автомобиль не найден' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteVehicle = async (req, res, next) => {
  try {
    const deleted = await Vehicle.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Автомобиль не найден' });
    }
    res.json({ message: 'Автомобиль успешно удален' });
  } catch (error) {
    next(error);
  }
};
