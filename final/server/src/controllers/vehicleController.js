import { Vehicle } from '../models/Vehicle.js';
import { buildSearchFilter, pickFields, resolveStatusType } from '../utils/helpers.js';

const STATUS_TYPE_MAP = {
  'В сервисе': 'blue',
  Ожидает: 'orange',
  Готов: 'green',
  Архив: 'gray',
};

const ALLOWED_FIELDS = ['model', 'details', 'plate', 'owner', 'lastVisit', 'repairsCount', 'status', 'statusType'];

export const getVehicles = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (status && status !== 'Все автомобили' && status !== 'Все') {
      filter.status = String(status);
    }

    const searchOr = buildSearchFilter(search, ['model', 'plate', 'owner']);
    if (searchOr) {
      filter.$or = searchOr;
    }

    const vehicles = await Vehicle.find(filter).sort({ createdAt: -1 }).lean();
    res.json(vehicles);
  } catch (error) {
    next(error);
  }
};

export const getVehicleById = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).lean();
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
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    const status = payload.status || 'В сервисе';
    const newVehicle = await Vehicle.create({
      ...payload,
      status,
      statusType: payload.statusType || resolveStatusType(status, STATUS_TYPE_MAP, 'blue'),
    });

    res.status(201).json(newVehicle);
  } catch (error) {
    next(error);
  }
};

export const updateVehicle = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    if (payload.status && !payload.statusType) {
      payload.statusType = resolveStatusType(payload.status, STATUS_TYPE_MAP, 'blue');
    }

    const updated = await Vehicle.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).lean();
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
    const deleted = await Vehicle.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Автомобиль не найден' });
    }
    res.json({ message: 'Автомобиль успешно удален' });
  } catch (error) {
    next(error);
  }
};
