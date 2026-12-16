import { Appointment } from '../models/Appointment.js';
import { Order } from '../models/Order.js';
import { Vehicle } from '../models/Vehicle.js';
import { Payment } from '../models/Payment.js';

export const getDashboardData = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const todayAppointmentsCount = await Appointment.countDocuments();
    const openOrdersCount = await Order.countDocuments({ status: { $ne: 'Архив' } });
    const inWorkVehiclesCount = await Vehicle.countDocuments({ status: 'В сервисе' });
    const readyOrders = await Order.find({ status: 'Готов' });
    const readyCount = readyOrders.length;
    const readySum = readyOrders.reduce((acc, o) => acc + (o.amount || 0), 0);

    const appointments = await Appointment.find().sort({ time: 1 }).limit(10);

    const attentionItems = [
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

    res.json({
      user: 'Александр',
      stats: [
        {
          label: 'Записи на сегодня',
          value: String(todayAppointmentsCount || 12),
          note: '+3 к вчера',
          icon: 'calendar',
        },
        {
          label: 'Открытые заказы',
          value: String(openOrdersCount || 18),
          note: '6 новых',
          icon: 'orders',
        },
        {
          label: 'Автомобили в работе',
          value: String(inWorkVehiclesCount || 7),
          note: '3 мастера',
          icon: 'work',
        },
        {
          label: 'Готовы к выдаче',
          value: String(readyCount || 5),
          note: `На ${readySum.toLocaleString('ru-RU')} ₽`,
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
    const monthlyRevenueBars = [42, 58, 49, 71, 65, 88, 78, 92, 83, 105, 96, 118];
    const monthLabels = ['Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек', 'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'];

    res.json({
      summary: {
        revenueMonth: '1,1 млн ₽',
        revenueGrowth: '↑ 14,8% к маю',
        averageBill: '24 680 ₽',
        averageBillGrowth: '↑ 3,2% к маю',
        occupancyRate: '82%',
        occupancyTarget: 'Цель — 85%',
      },
      monthlyRevenueBars,
      monthLabels,
    });
  } catch (error) {
    next(error);
  }
};
