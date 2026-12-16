import { Client } from '../models/Client.js';
import { buildSearchFilter, generateInitials, pickFields } from '../utils/helpers.js';

const ALLOWED_FIELDS = ['initials', 'name', 'subtitle', 'phone', 'car', 'visitsCount', 'lastVisit'];

export const getClients = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const filter = {};

    const searchOr = buildSearchFilter(search, ['name', 'phone', 'car']);
    if (searchOr) {
      filter.$or = searchOr;
    }

    const skip = (parsedPage - 1) * parsedLimit;
    const [total, clients] = await Promise.all([
      Client.countDocuments(filter),
      Client.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parsedLimit)
        .lean(),
    ]);

    res.json({
      clients,
      total,
      page: parsedPage,
      pages: Math.ceil(total / parsedLimit) || 1,
    });
  } catch (error) {
    next(error);
  }
};

export const getClientById = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id).lean();
    if (!client) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }
    res.json(client);
  } catch (error) {
    next(error);
  }
};

export const createClient = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    if (!payload.initials && payload.name) {
      payload.initials = generateInitials(payload.name);
    }
    const newClient = await Client.create(payload);
    res.status(201).json(newClient);
  } catch (error) {
    next(error);
  }
};

export const updateClient = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    if (payload.name && !payload.initials) {
      payload.initials = generateInitials(payload.name);
    }

    const updated = await Client.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteClient = async (req, res, next) => {
  try {
    const deleted = await Client.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }
    res.json({ message: 'Клиент успешно удален' });
  } catch (error) {
    next(error);
  }
};
