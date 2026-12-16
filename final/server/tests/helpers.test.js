import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeRegex,
  buildSearchFilter,
  pickFields,
  resolveStatusType,
  computePartStatus,
  generateInitials,
} from '../src/utils/helpers.js';
import { computeOrderTabs } from '../src/controllers/orderController.js';

describe('Backend helper utilities', () => {
  it('escapeRegex escapes special RegExp characters safely', () => {
    const raw = 'BMW (X5) [2024].*+?^${}|\\';
    const escaped = escapeRegex(raw);
    const regex = new RegExp(escaped, 'i');
    assert.equal(regex.test(raw), true);
    assert.equal(regex.test('BMW X5 2024'), false);
  });

  it('buildSearchFilter returns null for empty or non-string input', () => {
    assert.equal(buildSearchFilter('', ['name']), null);
    assert.equal(buildSearchFilter('   ', ['name']), null);
    assert.equal(buildSearchFilter(undefined, ['name']), null);
    assert.equal(buildSearchFilter(123, ['name']), null);
  });

  it('buildSearchFilter builds escaped $regex clauses for all fields', () => {
    const clauses = buildSearchFilter('  Kia [Rio]  ', ['client', 'car']);
    assert.deepEqual(clauses, [
      { client: { $regex: 'Kia \\[Rio\\]', $options: 'i' } },
      { car: { $regex: 'Kia \\[Rio\\]', $options: 'i' } },
    ]);
  });

  it('pickFields filters out disallowed and undefined properties', () => {
    const input = {
      _id: 'evil-id',
      __v: 99,
      name: 'Алексей',
      phone: undefined,
      car: 'BMW X3',
    };
    assert.deepEqual(pickFields(input, ['name', 'phone', 'car']), {
      name: 'Алексей',
      car: 'BMW X3',
    });
  });

  it('resolveStatusType maps known statuses and falls back properly', () => {
    const map = { Готов: 'green', Ожидает: 'orange' };
    assert.equal(resolveStatusType('Готов', map, 'blue'), 'green');
    assert.equal(resolveStatusType('Неизвестно', map, 'blue'), 'blue');
    assert.equal(resolveStatusType(undefined, map, 'gray'), 'gray');
  });

  it('computePartStatus classifies stock thresholds accurately', () => {
    assert.deepEqual(computePartStatus(0), { status: 'Нет в наличии', statusType: 'red' });
    assert.deepEqual(computePartStatus(-2), { status: 'Нет в наличии', statusType: 'red' });
    assert.deepEqual(computePartStatus(1), { status: 'Заканчивается', statusType: 'orange' });
    assert.deepEqual(computePartStatus(5), { status: 'Заканчивается', statusType: 'orange' });
    assert.deepEqual(computePartStatus(6), { status: 'В наличии', statusType: 'green' });
  });

  it('generateInitials extracts up to 2 uppercase initials', () => {
    assert.equal(generateInitials('Алексей Морозов'), 'АМ');
    assert.equal(generateInitials('  иван   петрович  сидоров '), 'ИП');
    assert.equal(generateInitials('Елена'), 'Е');
    assert.equal(generateInitials(''), '');
  });

  it('computeOrderTabs aggregates bucket counts into UI tabs', () => {
    const tabs = computeOrderTabs([
      { _id: 'Новый', count: 2 },
      { _id: 'Согласование', count: 3 },
      { _id: 'В работе', count: 4 },
      { _id: 'Ожидает запчасть', count: 1 },
      { _id: 'Готов', count: 5 },
      { _id: 'Архив', count: 10 },
    ]);

    assert.deepEqual(tabs, [
      { label: 'Все', count: 25 },
      { label: 'Новые', count: 5 },
      { label: 'В работе', count: 4 },
      { label: 'Ожидают', count: 1 },
      { label: 'Готовы', count: 5 },
    ]);
  });
});
