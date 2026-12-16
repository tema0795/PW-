import { Order } from '../models/Order.js';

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
        filter.status = { $regex: 'Ожидает', $options: 'i' };
      } else if (status === 'Готовы') {
        filter.status = 'Готов';
      } else {
        filter.status = status;
      }
    }

    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { client: { $regex: search, $options: 'i' } },
        { car: { $regex: search, $options: 'i' } },
        { service: { $regex: search, $options: 'i' } },
      ];
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });

    // Also calculate counts for tabs
    const allCount = await Order.countDocuments();
    const newCount = await Order.countDocuments({ status: { $in: ['Новый', 'Согласование'] } });
    const inWorkCount = await Order.countDocuments({ status: 'В работе' });
    const waitingCount = await Order.countDocuments({ status: { $regex: 'Ожидает', $options: 'i' } });
    const readyCount = await Order.countDocuments({ status: 'Готов' });

    res.json({
      orders,
      tabs: [
        { label: 'Все', count: allCount },
        { label: 'Новые', count: newCount },
        { label: 'В работе', count: inWorkCount },
        { label: 'Ожидают', count: waitingCount },
        { label: 'Готовы', count: readyCount },
      ],
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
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
    let { orderNumber } = req.body;
    if (!orderNumber) {
      const count = await Order.countDocuments();
      orderNumber = `ЗН-${2482 + count}`;
    }

    const statusTypeMap = {
      'В работе': 'blue',
      Согласование: 'orange',
      'Ожидает запчасть': 'orange',
      Готов: 'green',
      Архив: 'gray',
    };

    const newOrder = await Order.create({
      ...req.body,
      orderNumber,
      statusType: req.body.statusType || statusTypeMap[req.body.status] || 'blue',
    });

    res.status(201).json(newOrder);
  } catch (error) {
    next(error);
  }
};

export const updateOrder = async (req, res, next) => {
  try {
    const updated = await Order.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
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
    const deleted = await Order.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }
    res.json({ message: 'Заказ успешно удален' });
  } catch (error) {
    next(error);
  }
};
