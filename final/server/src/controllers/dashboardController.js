import { Appointment } from '../models/Appointment.js';
import { Order } from '../models/Order.js';
import { Vehicle } from '../models/Vehicle.js';
import { Part } from '../models/Part.js';
import { Payment } from '../models/Payment.js';

const DEFAULT_ATTENTION_ITEMS = [
  {
    id: 'att-1',
    type: 'orange',
    icon: 'clock',
    title: 'Ожидает согласования',
    subtitle: 'Заказ ЗН-2480 · Kia Rio',
    time: 'уже 1 ч 20 мин',
  },
  {
    id: 'att-2',
    type: 'red',
    icon: 'parts',
    title: 'Задержка поставки',
    subtitle: 'Заказ ЗН-2479 · Skoda Kodiaq',
    time: 'поставка ожидалась в 11:00',
  },
  {
    id: 'att-3',
    type: 'orange',
    icon: 'bell',
    title: 'Заканчивается запчасть',
    subtitle: 'Колодки передние Brembo (3 компл.)',
    time: 'требуется заказ',
  },
];

export const getDashboardData = async (req, res, next) => {
  try {
    const [
      appointmentsCount,
      orderStatsAgg,
      inWorkVehiclesCount,
      appointments,
      pendingOrders,
      lowStockParts,
    ] = await Promise.all([
      Appointment.countDocuments(),
      Order.aggregate([
        {
          $group: {
            _id: null,
            openCount: { $sum: { $cond: [{ $ne: ['$status', 'Архив'] }, 1, 0] } },
            newCount: { $sum: { $cond: [{ $in: ['$status', ['Новый', 'Согласование']] }, 1, 0] } },
            readyCount: { $sum: { $cond: [{ $eq: ['$status', 'Готов'] }, 1, 0] } },
            readySum: {
              $sum: { $cond: [{ $eq: ['$status', 'Готов'] }, { $ifNull: ['$amount', 0] }, 0] },
            },
          },
        },
      ]),
      Vehicle.countDocuments({ status: 'В сервисе' }),
      Appointment.find().sort({ time: 1, createdAt: -1 }).limit(10).lean(),
      Order.find({ status: { $in: ['Согласование', 'Ожидает запчасть'] } })
        .sort({ createdAt: -1 })
        .limit(2)
        .lean(),
      Part.find({ quantity: { $lte: 5 } }).sort({ quantity: 1 }).limit(2).lean(),
    ]);

    const orderStats = orderStatsAgg[0] || {
      openCount: 0,
      newCount: 0,
      readyCount: 0,
      readySum: 0,
    };

    const dynamicAttention = [];
    for (const order of pendingOrders) {
      dynamicAttention.push({
        id: `order-${order._id}`,
        type: order.status === 'Ожидает запчасть' ? 'red' : 'orange',
        icon: order.status === 'Ожидает запчасть' ? 'parts' : 'clock',
        title: order.status === 'Ожидает запчасть' ? 'Ожидает запчасть' : 'Ожидает согласования',
        subtitle: `Заказ ${order.orderNumber} · ${order.car}`,
        time: `${(order.amount || 0).toLocaleString('ru-RU')} ₽`,
      });
    }
    for (const part of lowStockParts) {
      dynamicAttention.push({
        id: `part-${part._id}`,
        type: part.quantity <= 0 ? 'red' : 'orange',
        icon: 'bell',
        title: part.quantity <= 0 ? 'Нет в наличии' : 'Заканчивается запчасть',
        subtitle: `${part.name} (${part.quantity} ${part.unit || 'шт.'})`,
        time: 'требуется заказ',
      });
    }

    const attentionItems =
      dynamicAttention.length > 0 ? dynamicAttention.slice(0, 4) : DEFAULT_ATTENTION_ITEMS;

    const uniqueMastersCount = new Set(appointments.map((a) => a.master).filter(Boolean)).size;

    res.json({
      user: 'Александр',
      stats: [
        {
          label: 'Записи на сегодня',
          value: String(appointmentsCount),
          note: `${appointments.filter((a) => a.status === 'В работе').length} в работе`,
          icon: 'calendar',
        },
        {
          label: 'Открытые заказы',
          value: String(orderStats.openCount),
          note: `${orderStats.newCount} новых`,
          icon: 'orders',
        },
        {
          label: 'Автомобили в работе',
          value: String(inWorkVehiclesCount),
          note: `${uniqueMastersCount || 1} мастера`,
          icon: 'work',
        },
        {
          label: 'Готовы к выдаче',
          value: String(orderStats.readyCount),
          note: `На ${orderStats.readySum.toLocaleString('ru-RU')} ₽`,
          icon: 'check',
        },
      ],
      appointments,
      attentionItems,
    });
  } catch (error) {
    next(error);
  }
};

export const getReportsData = async (req, res, next) => {
  try {
    const period = req.query.period === 'quarter' ? 'quarter' : 'year';
    const allBars = [42, 58, 49, 71, 65, 88, 78, 92, 83, 105, 96, 118];
    const allLabels = ['Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек', 'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'];

    const [paymentAgg, orderAgg] = await Promise.all([
      Payment.aggregate([
        {
          $group: {
            _id: null,
            totalSum: { $sum: { $ifNull: ['$total', 0] } },
            count: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            activeOrders: { $sum: { $cond: [{ $ne: ['$status', 'Архив'] }, 1, 0] } },
            avgAmount: { $avg: { $ifNull: ['$amount', 0] } },
          },
        },
      ]),
    ]);

    const orderSummary = orderAgg[0];
    const paymentSummary = paymentAgg[0];
    const averageBillValue = orderSummary?.avgAmount ? Math.round(orderSummary.avgAmount) : 24680;
    const occupancyNum = orderSummary?.totalOrders
      ? Math.min(98, Math.max(45, Math.round((orderSummary.activeOrders / orderSummary.totalOrders) * 100)))
      : 82;

    const monthlyRevenueBars = period === 'quarter' ? allBars.slice(-3) : allBars;
    const monthLabels = period === 'quarter' ? allLabels.slice(-3) : allLabels;

    const totalRevenue = paymentSummary?.totalSum ? paymentSummary.totalSum : 1106050;
    const formattedRevenue =
      totalRevenue >= 1_000_000
        ? `${(totalRevenue / 1_000_000).toFixed(1).replace('.', ',')} млн ₽`
        : `${totalRevenue.toLocaleString('ru-RU')} ₽`;

    res.json({
      period,
      summary: {
        revenueMonth: formattedRevenue,
        revenueGrowth: '↑ 14,8% к маю',
        averageBill: `${averageBillValue.toLocaleString('ru-RU')} ₽`,
        averageBillGrowth: '↑ 3,2% к маю',
        occupancyRate: `${occupancyNum}%`,
        occupancyTarget: 'Цель — 85%',
      },
      monthlyRevenueBars,
      monthLabels,
    });
  } catch (error) {
    next(error);
  }
};
