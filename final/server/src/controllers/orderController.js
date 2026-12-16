import { Order } from '../models/Order.js';
import { buildSearchFilter, escapeRegex, pickFields, resolveStatusType } from '../utils/helpers.js';

const STATUS_TYPE_MAP = {
  Новый: 'blue',
  'В работе': 'blue',
  Согласование: 'orange',
  'Ожидает запчасть': 'orange',
  Готов: 'green',
  Архив: 'gray',
};

const ALLOWED_FIELDS = [
  'orderNumber',
  'client',
  'car',
  'service',
  'amount',
  'status',
  'statusType',
  'servicesCost',
  'partsCost',
  'paymentStatus',
  'notes',
];

export function computeOrderTabs(statusBuckets) {
  let allCount = 0;
  let newCount = 0;
  let inWorkCount = 0;
  let waitingCount = 0;
  let readyCount = 0;

  for (const { _id: statusName, count } of statusBuckets) {
    allCount += count;
    if (statusName === 'Новый' || statusName === 'Согласование') {
      newCount += count;
    } else if (statusName === 'В работе') {
      inWorkCount += count;
    } else if (typeof statusName === 'string' && /ожидает/i.test(statusName)) {
      waitingCount += count;
    } else if (statusName === 'Готов') {
      readyCount += count;
    }
  }

  return [
    { label: 'Все', count: allCount },
    { label: 'Новые', count: newCount },
    { label: 'В работе', count: inWorkCount },
    { label: 'Ожидают', count: waitingCount },
    { label: 'Готовы', count: readyCount },
  ];
}

export const getOrders = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'Все') {
      if (status === 'Новые') {
        filter.status = { $in: ['Новый', 'Согласование'] };
      } else if (status === 'В работе') {
        filter.status = 'В работе';
      } else if (status === 'Ожидают') {
        filter.status = { $regex: escapeRegex('Ожидает'), $options: 'i' };
      } else if (status === 'Готовы') {
        filter.status = 'Готов';
      } else {
        filter.status = String(status);
      }
    }

    const searchOr = buildSearchFilter(search, ['orderNumber', 'client', 'car', 'service']);
    if (searchOr) {
      filter.$or = searchOr;
    }

    // Execute list query + single aggregation for tab counts in parallel
    const [orders, statusBuckets] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).lean(),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    res.json({
      orders,
      tabs: computeOrderTabs(statusBuckets),
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).lean();
    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    let { orderNumber } = payload;

    if (!orderNumber) {
      const existingNumbers = await Order.find({ orderNumber: /^ЗН-\d+$/ })
        .select('orderNumber')
        .lean();
      let maxNum = 2481;
      for (const doc of existingNumbers) {
        const parsed = parseInt(doc.orderNumber.slice(3), 10);
        if (!Number.isNaN(parsed) && parsed > maxNum) {
          maxNum = parsed;
        }
      }
      orderNumber = `ЗН-${maxNum + 1}`;
    }

    const status = payload.status || 'В работе';
    const newOrder = await Order.create({
      ...payload,
      orderNumber,
      status,
      statusType: payload.statusType || resolveStatusType(status, STATUS_TYPE_MAP, 'blue'),
    });

    res.status(201).json(newOrder);
  } catch (error) {
    next(error);
  }
};

export const updateOrder = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    if (payload.status && !payload.statusType) {
      payload.statusType = resolveStatusType(payload.status, STATUS_TYPE_MAP, 'blue');
    }

    const updated = await Order.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteOrder = async (req, res, next) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }
    res.json({ message: 'Заказ успешно удален' });
  } catch (error) {
    next(error);
  }
};
