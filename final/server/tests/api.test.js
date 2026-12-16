import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

import { createApp } from '../src/app.js';
import { Appointment } from '../src/models/Appointment.js';
import { Order } from '../src/models/Order.js';
import { Client } from '../src/models/Client.js';
import { Vehicle } from '../src/models/Vehicle.js';
import { Service } from '../src/models/Service.js';
import { Part } from '../src/models/Part.js';
import { Payment } from '../src/models/Payment.js';
import { Settings } from '../src/models/Settings.js';

const app = createApp();

// Helper to build a chainable Mongoose query mock (.sort().skip().limit().select().lean())
function mockQuery(result) {
  const chain = {
    sort() { return this; },
    skip() { return this; },
    limit() { return this; },
    select() { return this; },
    lean() { return Promise.resolve(result); },
    then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); },
  };
  return chain;
}

describe('REST API integration tests', () => {
  const restores = [];
  const stub = (obj, method, fn) => {
    const m = mockMethod(obj, method, fn);
    restores.push(m);
    return m;
  };

  function mockMethod(obj, method, impl) {
    const original = obj[method];
    const calls = [];
    obj[method] = (...args) => {
      calls.push(args);
      return impl(...args);
    };
    return {
      calls,
      restore() {
        obj[method] = original;
      },
    };
  }

  afterEach(() => {
    while (restores.length > 0) {
      restores.pop().restore();
    }
  });

  describe('System & documentation routes', () => {
    it('GET /api/health returns service status and security headers', async () => {
      const res = await request(app).get('/api/health');
      assert.equal(res.status, 200);
      assert.equal(res.body.status, 'ok');
      assert.equal(res.body.service, 'AutoProfi Backend API');
      assert.ok('dbState' in res.body);
      assert.equal(res.headers['x-content-type-options'], 'nosniff');
      assert.equal(res.headers['x-frame-options'], 'SAMEORIGIN');
      assert.equal(res.headers['x-powered-by'], undefined);
    });

    it('GET /api returns API metadata and route list', async () => {
      const res = await request(app).get('/api');
      assert.equal(res.status, 200);
      assert.equal(res.body.name, 'АвтоПрофи API');
      assert.ok(res.body.routes.includes('/api/orders'));
    });

    it('GET /api/docs.json returns OpenAPI 3.0 spec', async () => {
      const res = await request(app).get('/api/docs.json');
      assert.equal(res.status, 200);
      assert.ok(res.body.openapi.startsWith('3.'));
    });

    it('GET /swagger redirects to /api/docs', async () => {
      const res = await request(app).get('/swagger');
      assert.equal(res.status, 302);
      assert.equal(res.headers.location, '/api/docs');
    });

    it('returns 404 JSON on unknown route and 400 on invalid JSON', async () => {
      const notFound = await request(app).get('/api/nonexistent');
      assert.equal(notFound.status, 404);
      assert.match(notFound.body.error, /не найден/);

      const badJson = await request(app)
        .post('/api/orders')
        .set('Content-Type', 'application/json')
        .send('{"broken":');
      assert.equal(badJson.status, 400);
    });
  });

  describe('Appointments API', () => {
    it('GET /api/appointments escapes special regex characters in search', async () => {
      const findMock = stub(Appointment, 'find', () =>
        mockQuery([{ _id: '1', time: '09:00', client: 'Иван', car: 'BMW (X5)', service: 'ТО', master: 'Соколов' }])
      );

      const res = await request(app).get('/api/appointments?search=BMW%20(X5)');
      assert.equal(res.status, 200);
      assert.equal(res.body.length, 1);
      const filterArg = findMock.calls[0][0];
      assert.equal(filterArg.$or[1].car.$regex, 'BMW \\(X5\\)');
    });

    it('POST/GET/:id/PUT/DELETE /api/appointments handle CRUD and 404s', async () => {
      stub(Appointment, 'create', (doc) => Promise.resolve({ _id: 'a1', ...doc }));
      const created = await request(app)
        .post('/api/appointments')
        .send({ time: '10:00', client: 'Анна', car: 'Audi', service: 'ТО', master: 'Климов' });
      assert.equal(created.status, 201);
      assert.equal(created.body.statusType, 'blue');

      stub(Appointment, 'findById', () => mockQuery(null));
      const missing = await request(app).get('/api/appointments/507f1f77bcf86cd799439011');
      assert.equal(missing.status, 404);

      stub(Appointment, 'findByIdAndUpdate', (id, payload) =>
        mockQuery({ _id: id, ...payload })
      );
      const updated = await request(app)
        .put('/api/appointments/507f1f77bcf86cd799439011')
        .send({ status: 'Готов' });
      assert.equal(updated.status, 200);
      assert.equal(updated.body.statusType, 'green');

      stub(Appointment, 'findByIdAndDelete', () => mockQuery({ _id: 'a1' }));
      const deleted = await request(app).delete('/api/appointments/507f1f77bcf86cd799439011');
      assert.equal(deleted.status, 200);
    });
  });

  describe('Orders API', () => {
    it('GET /api/orders returns orders and aggregated tabs', async () => {
      stub(Order, 'find', () =>
        mockQuery([{ _id: 'o1', orderNumber: 'ЗН-2481', client: 'Морозов', status: 'В работе', amount: 28400 }])
      );
      stub(Order, 'aggregate', () =>
        Promise.resolve([
          { _id: 'В работе', count: 3 },
          { _id: 'Согласование', count: 2 },
          { _id: 'Готов', count: 1 },
        ])
      );

      const res = await request(app).get('/api/orders?status=В%20работе');
      assert.equal(res.status, 200);
      assert.equal(res.body.orders.length, 1);
      assert.deepEqual(res.body.tabs, [
        { label: 'Все', count: 6 },
        { label: 'Новые', count: 2 },
        { label: 'В работе', count: 3 },
        { label: 'Ожидают', count: 0 },
        { label: 'Готовы', count: 1 },
      ]);
    });

    it('POST /api/orders generates sequential orderNumber avoiding deletion collisions', async () => {
      stub(Order, 'find', () =>
        mockQuery([{ orderNumber: 'ЗН-2480' }, { orderNumber: 'ЗН-2485' }])
      );
      let createdDoc = null;
      stub(Order, 'create', (doc) => {
        createdDoc = doc;
        return Promise.resolve({ _id: 'o2', ...doc });
      });

      const res = await request(app)
        .post('/api/orders')
        .send({ _id: 'injected', client: 'Тест', car: 'Kia', service: 'ТО', amount: 5000, status: 'Готов' });

      assert.equal(res.status, 201);
      assert.equal(createdDoc.orderNumber, 'ЗН-2486');
      assert.equal(createdDoc._id, undefined);
      assert.equal(createdDoc.statusType, 'green');
    });
  });

  describe('Clients API', () => {
    it('GET /api/clients clamps invalid pagination parameters safely', async () => {
      const countMock = stub(Client, 'countDocuments', () => Promise.resolve(3));
      const findMock = stub(Client, 'find', () =>
        mockQuery([{ _id: 'c1', name: 'Алексей Морозов', phone: '+7 999 000-00-00' }])
      );

      const res = await request(app).get('/api/clients?page=-5&limit=500&search=Алексей');
      assert.equal(res.status, 200);
      assert.equal(res.body.page, 1);
      assert.equal(res.body.total, 3);
      assert.equal(countMock.calls.length, 1);
      assert.equal(findMock.calls.length, 1);
    });

    it('POST /api/clients generates initials when omitted', async () => {
      stub(Client, 'create', (doc) => Promise.resolve({ _id: 'c2', ...doc }));
      const res = await request(app)
        .post('/api/clients')
        .send({ name: 'Сергей Иванов', phone: '+7 900 111-22-33' });
      assert.equal(res.status, 201);
      assert.equal(res.body.initials, 'СИ');
    });
  });

  describe('Vehicles & Services API', () => {
    it('GET & POST /api/vehicles work with status filtering', async () => {
      stub(Vehicle, 'find', () => mockQuery([{ _id: 'v1', model: 'BMW X3', plate: 'А777МР', status: 'Готов' }]));
      const list = await request(app).get('/api/vehicles?status=Готов');
      assert.equal(list.status, 200);
      assert.equal(list.body.length, 1);

      stub(Vehicle, 'create', (doc) => Promise.resolve({ _id: 'v2', ...doc }));
      const created = await request(app)
        .post('/api/vehicles')
        .send({ model: 'Kia Rio', plate: 'К111АА', owner: 'Иван', status: 'Ожидает' });
      assert.equal(created.status, 201);
      assert.equal(created.body.statusType, 'orange');
    });

    it('GET & POST /api/services support category filtering', async () => {
      stub(Service, 'find', () => mockQuery([{ _id: 's1', name: 'ТО', category: 'ТО', price: 2500 }]));
      const list = await request(app).get('/api/services?category=ТО');
      assert.equal(list.status, 200);
      assert.equal(list.body[0].name, 'ТО');
    });
  });

  describe('Parts API', () => {
    it('GET /api/parts returns items, totalCount, and lowStockCount', async () => {
      stub(Part, 'find', () => mockQuery([{ _id: 'p1', article: 'OF-1', name: 'Фильтр', quantity: 2 }]));
      stub(Part, 'countDocuments', (filter) => Promise.resolve(filter ? 1 : 4));

      const res = await request(app).get('/api/parts');
      assert.equal(res.status, 200);
      assert.equal(res.body.totalCount, 4);
      assert.equal(res.body.lowStockCount, 1);
    });

    it('PUT /api/parts recalculates status and statusType when quantity changes', async () => {
      stub(Part, 'findByIdAndUpdate', (id, payload) =>
        mockQuery({ _id: id, article: 'OF-1', ...payload })
      );

      const res = await request(app)
        .put('/api/parts/507f1f77bcf86cd799439011')
        .send({ quantity: 0 });
      assert.equal(res.status, 200);
      assert.equal(res.body.status, 'Нет в наличии');
      assert.equal(res.body.statusType, 'red');
    });
  });

  describe('Payments API', () => {
    it('GET /api/payments aggregates financial totals via MongoDB pipeline', async () => {
      stub(Payment, 'find', () =>
        mockQuery([{ _id: 'pay1', orderNumber: 'ЗН-2478', client: 'Соколова', total: 9800, status: 'Оплачено' }])
      );
      stub(Payment, 'aggregate', () =>
        Promise.resolve([{ _id: null, servicesCost: 17300, partsCost: 20900, totalSum: 38200, paidSum: 9800 }])
      );

      const res = await request(app).get('/api/payments');
      assert.equal(res.status, 200);
      assert.equal(res.body.payments.length, 1);
      assert.deepEqual(res.body.stats, {
        servicesCost: 17300,
        partsCost: 20900,
        totalSum: 38200,
        paidSum: 9800,
      });
    });

    it('POST /api/payments computes total from servicesCost + partsCost', async () => {
      stub(Payment, 'create', (doc) => Promise.resolve({ _id: 'pay2', ...doc }));
      const res = await request(app)
        .post('/api/payments')
        .send({ orderNumber: 'ЗН-2490', client: 'Романов', servicesCost: 4000, partsCost: 6000, status: 'Оплачено' });
      assert.equal(res.status, 201);
      assert.equal(res.body.total, 10000);
      assert.equal(res.body.statusType, 'green');
    });
  });

  describe('Settings & Dashboard API', () => {
    it('GET & PUT /api/settings load and update company settings', async () => {
      stub(Settings, 'findOne', () =>
        mockQuery({ _id: 'set1', companyName: 'АвтоПрофи Сервис', phone: '+7 495 120-45-60' })
      );
      const getRes = await request(app).get('/api/settings');
      assert.equal(getRes.status, 200);
      assert.equal(getRes.body.companyName, 'АвтоПрофи Сервис');

      stub(Settings, 'findByIdAndUpdate', (id, payload) => mockQuery({ _id: id, ...payload }));
      const putRes = await request(app)
        .put('/api/settings')
        .send({ companyName: 'АвтоПрофи Премиум' });
      assert.equal(putRes.status, 200);
      assert.equal(putRes.body.companyName, 'АвтоПрофи Премиум');
    });

    it('GET /api/dashboard/stats returns aggregated metrics and dynamic attention items', async () => {
      stub(Appointment, 'countDocuments', () => Promise.resolve(4));
      stub(Appointment, 'find', () =>
        mockQuery([{ _id: 'a1', time: '09:00', client: 'Морозов', car: 'BMW', service: 'ТО', master: 'Соколов', status: 'В работе' }])
      );
      stub(Order, 'aggregate', () =>
        Promise.resolve([{ _id: null, openCount: 5, newCount: 2, readyCount: 1, readySum: 9800 }])
      );
      stub(Order, 'find', () =>
        mockQuery([{ _id: 'o1', orderNumber: 'ЗН-2480', car: 'Kia Rio', status: 'Согласование', amount: 3500 }])
      );
      stub(Vehicle, 'countDocuments', () => Promise.resolve(2));
      stub(Part, 'find', () =>
        mockQuery([{ _id: 'p1', name: 'Колодки Brembo', quantity: 3, unit: 'компл.' }])
      );

      const res = await request(app).get('/api/dashboard/stats');
      assert.equal(res.status, 200);
      assert.equal(res.body.stats[0].value, '4');
      assert.equal(res.body.stats[1].value, '5');
      assert.equal(res.body.stats[2].value, '2');
      assert.equal(res.body.stats[3].value, '1');
      assert.equal(res.body.attentionItems.length, 2);
      assert.equal(res.body.attentionItems[0].title, 'Ожидает согласования');
    });

    it('GET /api/dashboard/reports supports year and quarter periods', async () => {
      stub(Payment, 'aggregate', () => Promise.resolve([{ _id: null, totalSum: 1200000, count: 10 }]));
      stub(Order, 'aggregate', () => Promise.resolve([{ _id: null, totalOrders: 10, activeOrders: 8, avgAmount: 25000 }]));

      const yearRes = await request(app).get('/api/dashboard/reports?period=year');
      assert.equal(yearRes.status, 200);
      assert.equal(yearRes.body.monthlyRevenueBars.length, 12);

      const quarterRes = await request(app).get('/api/dashboard/reports?period=quarter');
      assert.equal(quarterRes.status, 200);
      assert.equal(quarterRes.body.monthlyRevenueBars.length, 3);
    });
  });
});
