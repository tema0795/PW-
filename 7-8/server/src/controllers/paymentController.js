import { Payment } from '../models/Payment.js';

export const getPayments = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (status && status !== 'Все оплаты' && status !== 'Все') {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { client: { $regex: search, $options: 'i' } },
      ];
    }

    const payments = await Payment.find(filter).sort({ createdAt: -1 });

    // Financial summaries
    const allPayments = await Payment.find();
    const totalServices = allPayments.reduce((acc, p) => acc + (p.servicesCost || 0), 0);
    const totalParts = allPayments.reduce((acc, p) => acc + (p.partsCost || 0), 0);
    const totalSum = allPayments.reduce((acc, p) => acc + (p.total || 0), 0);
    const totalPaid = allPayments
      .filter((p) => p.status === 'Оплачено')
      .reduce((acc, p) => acc + (p.total || 0), 0);

    res.json({
      payments,
      stats: {
        servicesCost: totalServices,
        partsCost: totalParts,
        totalSum,
        paidSum: totalPaid,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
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
    const { orderNumber, client, servicesCost = 0, partsCost = 0, total, status, statusType } = req.body;
    const calculatedTotal = total !== undefined ? total : Number(servicesCost) + Number(partsCost);

    const statusTypeMap = {
      Оплачено: 'green',
      'При выдаче': 'blue',
      Ожидает: 'orange',
    };

    const newPayment = await Payment.create({
      orderNumber,
      client,
      servicesCost,
      partsCost,
      total: calculatedTotal,
      status: status || 'Ожидает',
      statusType: statusType || statusTypeMap[status] || 'orange',
    });

    res.status(201).json(newPayment);
  } catch (error) {
    next(error);
  }
};

export const updatePayment = async (req, res, next) => {
  try {
    const updated = await Payment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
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
    const deleted = await Payment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Запись об оплате не найдена' });
    }
    res.json({ message: 'Запись об оплате успешно удалена' });
  } catch (error) {
    next(error);
  }
};
