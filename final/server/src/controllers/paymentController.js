import { Payment } from '../models/Payment.js';
import { buildSearchFilter, pickFields, resolveStatusType } from '../utils/helpers.js';

const STATUS_TYPE_MAP = {
  Оплачено: 'green',
  'При выдаче': 'blue',
  Ожидает: 'orange',
};

const ALLOWED_FIELDS = ['orderNumber', 'client', 'servicesCost', 'partsCost', 'total', 'status', 'statusType', 'paymentDate'];

export const getPayments = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (status && status !== 'Все оплаты' && status !== 'Все') {
      filter.status = String(status);
    }

    const searchOr = buildSearchFilter(search, ['orderNumber', 'client']);
    if (searchOr) {
      filter.$or = searchOr;
    }

    // Aggregate totals directly in MongoDB instead of loading entire collection into memory
    const [payments, statsAgg] = await Promise.all([
      Payment.find(filter).sort({ createdAt: -1 }).lean(),
      Payment.aggregate([
        {
          $group: {
            _id: null,
            servicesCost: { $sum: { $ifNull: ['$servicesCost', 0] } },
            partsCost: { $sum: { $ifNull: ['$partsCost', 0] } },
            totalSum: { $sum: { $ifNull: ['$total', 0] } },
            paidSum: {
              $sum: {
                $cond: [{ $eq: ['$status', 'Оплачено'] }, { $ifNull: ['$total', 0] }, 0],
              },
            },
          },
        },
      ]),
    ]);

    const statsSummary = statsAgg[0] || {
      servicesCost: 0,
      partsCost: 0,
      totalSum: 0,
      paidSum: 0,
    };

    res.json({
      payments,
      stats: {
        servicesCost: statsSummary.servicesCost,
        partsCost: statsSummary.partsCost,
        totalSum: statsSummary.totalSum,
        paidSum: statsSummary.paidSum,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id).lean();
    if (!payment) {
      return res.status(404).json({ error: 'Запись об оплате не найдена' });
    }
    res.json(payment);
  } catch (error) {
    next(error);
  }
};

export const createPayment = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    const servicesCost = Number(payload.servicesCost ?? 0);
    const partsCost = Number(payload.partsCost ?? 0);
    const calculatedTotal =
      payload.total !== undefined ? Number(payload.total) : servicesCost + partsCost;
    const status = payload.status || 'Ожидает';

    const newPayment = await Payment.create({
      ...payload,
      servicesCost,
      partsCost,
      total: calculatedTotal,
      status,
      statusType: payload.statusType || resolveStatusType(status, STATUS_TYPE_MAP, 'orange'),
    });

    res.status(201).json(newPayment);
  } catch (error) {
    next(error);
  }
};

export const updatePayment = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    if (payload.status && !payload.statusType) {
      payload.statusType = resolveStatusType(payload.status, STATUS_TYPE_MAP, 'orange');
    }
    if (payload.total === undefined && (payload.servicesCost !== undefined || payload.partsCost !== undefined)) {
      const existing = await Payment.findById(req.params.id).lean();
      if (!existing) {
        return res.status(404).json({ error: 'Запись об оплате не найдена' });
      }
      const servicesCost = Number(payload.servicesCost ?? existing.servicesCost ?? 0);
      const partsCost = Number(payload.partsCost ?? existing.partsCost ?? 0);
      payload.total = servicesCost + partsCost;
    }

    const updated = await Payment.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) {
      return res.status(404).json({ error: 'Запись об оплате не найдена' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deletePayment = async (req, res, next) => {
  try {
    const deleted = await Payment.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Запись об оплате не найдена' });
    }
    res.json({ message: 'Запись об оплате успешно удалена' });
  } catch (error) {
    next(error);
  }
};
