import { Service } from '../models/Service.js';
import { buildSearchFilter, pickFields, resolveStatusType } from '../utils/helpers.js';

const STATUS_TYPE_MAP = {
  Активна: 'green',
  Архив: 'gray',
};

const ALLOWED_FIELDS = ['name', 'category', 'normHours', 'price', 'status', 'statusType'];

export const getServices = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (category && category !== 'Все категории' && category !== 'Все') {
      filter.category = String(category);
    }

    const searchOr = buildSearchFilter(search, ['name', 'category']);
    if (searchOr) {
      filter.$or = searchOr;
    }

    const services = await Service.find(filter).sort({ category: 1, name: 1 }).lean();
    res.json(services);
  } catch (error) {
    next(error);
  }
};

export const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id).lean();
    if (!service) {
      return res.status(404).json({ error: 'Услуга не найдена' });
    }
    res.json(service);
  } catch (error) {
    next(error);
  }
};

export const createService = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    const status = payload.status || 'Активна';
    const newService = await Service.create({
      ...payload,
      status,
      statusType: payload.statusType || resolveStatusType(status, STATUS_TYPE_MAP, 'green'),
    });
    res.status(201).json(newService);
  } catch (error) {
    next(error);
  }
};

export const updateService = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    if (payload.status && !payload.statusType) {
      payload.statusType = resolveStatusType(payload.status, STATUS_TYPE_MAP, 'green');
    }

    const updated = await Service.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) {
      return res.status(404).json({ error: 'Услуга не найдена' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteService = async (req, res, next) => {
  try {
    const deleted = await Service.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Услуга не найдена' });
    }
    res.json({ message: 'Услуга успешно удалена' });
  } catch (error) {
    next(error);
  }
};
