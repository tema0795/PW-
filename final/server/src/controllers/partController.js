import { Part } from '../models/Part.js';
import { buildSearchFilter, computePartStatus, pickFields } from '../utils/helpers.js';

const ALLOWED_FIELDS = ['article', 'name', 'brand', 'quantity', 'unit', 'price', 'status', 'statusType'];

export const getParts = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (status && status !== 'Все категории' && status !== 'Все') {
      filter.status = String(status);
    }

    const searchOr = buildSearchFilter(search, ['article', 'name', 'brand']);
    if (searchOr) {
      filter.$or = searchOr;
    }

    const [parts, totalCount, lowStockCount] = await Promise.all([
      Part.find(filter).sort({ name: 1 }).lean(),
      Part.countDocuments(),
      Part.countDocuments({ quantity: { $lte: 5 } }),
    ]);

    res.json({
      parts,
      totalCount,
      lowStockCount,
    });
  } catch (error) {
    next(error);
  }
};

export const getPartById = async (req, res, next) => {
  try {
    const part = await Part.findById(req.params.id).lean();
    if (!part) {
      return res.status(404).json({ error: 'Запчасть не найдена' });
    }
    res.json(part);
  } catch (error) {
    next(error);
  }
};

export const createPart = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    const newPart = await Part.create(payload);
    res.status(201).json(newPart);
  } catch (error) {
    next(error);
  }
};

export const updatePart = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    if (payload.quantity !== undefined) {
      const computed = computePartStatus(payload.quantity);
      payload.status = computed.status;
      payload.statusType = computed.statusType;
    }

    const updated = await Part.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) {
      return res.status(404).json({ error: 'Запчасть не найдена' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deletePart = async (req, res, next) => {
  try {
    const deleted = await Part.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Запчасть не найдена' });
    }
    res.json({ message: 'Запчасть успешно удалена' });
  } catch (error) {
    next(error);
  }
};
