import { Part } from '../models/Part.js';

export const getParts = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (status && status !== 'Все категории' && status !== 'Все') {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { article: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    const parts = await Part.find(filter).sort({ name: 1 });
    const lowStockCount = await Part.countDocuments({ quantity: { $lte: 5 } });
    const totalCount = await Part.countDocuments();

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
    const part = await Part.findById(req.params.id);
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
    const newPart = await Part.create(req.body);
    res.status(201).json(newPart);
  } catch (error) {
    next(error);
  }
};

export const updatePart = async (req, res, next) => {
  try {
    const updated = await Part.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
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
    const deleted = await Part.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Запчасть не найдена' });
    }
    res.json({ message: 'Запчасть успешно удалена' });
  } catch (error) {
    next(error);
  }
};
