import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { errorHandler } from '../src/middleware/errorHandler.js';

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('errorHandler middleware', () => {
  it('returns 400 on malformed JSON SyntaxError', () => {
    const err = new SyntaxError('Unexpected token');
    err.type = 'entity.parse.failed';
    const res = createMockRes();

    errorHandler(err, { method: 'POST', url: '/api/orders' }, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, 'Некорректный формат JSON в теле запроса');
  });

  it('returns 400 with details on Mongoose ValidationError', () => {
    const err = {
      name: 'ValidationError',
      errors: {
        client: { message: 'Имя клиента обязательно' },
        time: { message: 'Время обязательно' },
      },
    };
    const res = createMockRes();

    errorHandler(err, { method: 'POST', url: '/api/appointments' }, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error, 'Ошибка валидации данных');
    assert.deepEqual(res.body.details, ['Имя клиента обязательно', 'Время обязательно']);
  });

  it('returns 409 on Mongoose duplicate key error (with or without keyValue)', () => {
    const res1 = createMockRes();
    errorHandler({ code: 11000, keyValue: { article: 'BP-4471' } }, { method: 'POST', url: '/api/parts' }, res1, () => {});
    assert.equal(res1.statusCode, 409);
    assert.match(res1.body.error, /BP-4471/);

    const res2 = createMockRes();
    errorHandler({ code: 11000 }, { method: 'POST', url: '/api/parts' }, res2, () => {});
    assert.equal(res2.statusCode, 409);
  });

  it('returns 400 on Mongoose CastError', () => {
    const res = createMockRes();
    errorHandler({ name: 'CastError', value: 'bad-id' }, { method: 'GET', url: '/api/orders/bad-id' }, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.match(res.body.error, /bad-id/);
  });

  it('uses custom status or defaults to 500', () => {
    const res1 = createMockRes();
    errorHandler({ status: 422, message: 'Unprocessable' }, { method: 'POST', url: '/x' }, res1, () => {});
    assert.equal(res1.statusCode, 422);
    assert.equal(res1.body.error, 'Unprocessable');

    const res2 = createMockRes();
    errorHandler(new Error('Boom'), { method: 'GET', url: '/y' }, res2, () => {});
    assert.equal(res2.statusCode, 500);
    assert.equal(res2.body.error, 'Boom');
  });
});
