<?php
if (!defined('ABSPATH')) {
    exit;
}
$req = new WP_REST_Request('GET', '/autoprofi/v1/payments');
$data = AutoProfi_REST::get_payments($req)->get_data();
$payments = $data['payments'] ?? [];
$stats = $data['stats'] ?? ['servicesCost' => 0, 'partsCost' => 0, 'totalSum' => 0, 'paidSum' => 0];
$parts_share = $stats['totalSum'] > 0 ? round(($stats['partsCost'] / $stats['totalSum']) * 100) : 0;
?>
<div class="page-header">
    <div>
        <h1>Оплата</h1>
        <p>Финансы по заказам за текущий месяц</p>
    </div>
    <button type="button" class="button button-primary" data-open-modal="modal-payment">
        <?php echo autoprofi_icon('plus', 15); ?>
        Принять оплату
    </button>
</div>

<div class="stats-grid three" id="payment-stats-grid">
    <div class="card stat-card">
        <div class="stat-copy">
            <p>Стоимость работ</p>
            <strong data-stat="servicesCost"><?php echo esc_html(autoprofi_format_rub($stats['servicesCost'])); ?></strong>
            <span class="positive">+12% к прошлому месяцу</span>
        </div>
    </div>
    <div class="card stat-card">
        <div class="stat-copy">
            <p>Стоимость запчастей</p>
            <strong data-stat="partsCost"><?php echo esc_html(autoprofi_format_rub($stats['partsCost'])); ?></strong>
            <span data-stat="partsShare"><?php echo esc_html((string) $parts_share); ?>% от оборота</span>
        </div>
    </div>
    <div class="card stat-card accent">
        <div class="stat-copy">
            <p>Общая сумма</p>
            <strong data-stat="totalSum"><?php echo esc_html(autoprofi_format_rub($stats['totalSum'])); ?></strong>
            <span data-stat="paidSum">Оплачено <?php echo esc_html(autoprofi_format_rub($stats['paidSum'])); ?></span>
        </div>
    </div>
</div>

<div class="card" data-list-section="payments">
    <div class="toolbar">
        <div class="search">
            <?php echo autoprofi_icon('search', 16); ?>
            <input type="text" placeholder="Заказ или клиент" data-search-input>
        </div>
        <div class="filter-group">
            <select class="select" data-filter-select aria-label="Статус оплаты">
                <option value="Все оплаты">Все оплаты</option>
                <option value="Оплачено">Оплачено</option>
                <option value="При выдаче">При выдаче</option>
                <option value="Ожидает">Ожидает</option>
            </select>
        </div>
    </div>
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>Заказ</th>
                    <th>Клиент</th>
                    <th>Работы</th>
                    <th>Запчасти</th>
                    <th>Итого</th>
                    <th>Оплата</th>
                </tr>
            </thead>
            <tbody data-table-body>
                <?php if (empty($payments)) : ?>
                    <tr><td colspan="6" class="empty-state">Оплаты не найдены</td></tr>
                <?php else : ?>
                    <?php foreach ($payments as $p) : ?>
                        <tr>
                            <td><?php echo esc_html($p['orderNumber']); ?></td>
                            <td><?php echo esc_html($p['client']); ?></td>
                            <td><?php echo esc_html(autoprofi_format_rub($p['servicesCost'])); ?></td>
                            <td><?php echo $p['partsCost'] ? esc_html(autoprofi_format_rub($p['partsCost'])) : '—'; ?></td>
                            <td><b><?php echo esc_html(autoprofi_format_rub($p['total'])); ?></b></td>
                            <td><?php echo autoprofi_status_badge($p['status'], $p['statusType']); ?></td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<div class="modal-overlay" id="modal-payment" hidden role="dialog" aria-modal="true" aria-labelledby="modal-payment-title">
    <div class="modal-dialog">
        <div class="modal-header">
            <h3 id="modal-payment-title">Принять / Зафиксировать оплату</h3>
            <button type="button" class="button button-ghost" data-close-modal aria-label="Закрыть">✕</button>
        </div>
        <form class="modal-form" data-entity="payments">
            <div class="alert-banner error" hidden></div>
            <div class="form-field">
                <label class="form-field-label">Номер заказа</label>
                <input type="text" name="orderNumber" required class="form-input" value="ЗН-2482">
            </div>
            <div class="form-field">
                <label class="form-field-label">Клиент (ФИО)</label>
                <input type="text" name="client" required class="form-input" placeholder="Евгений Романов">
            </div>
            <div class="form-row-2">
                <div class="form-field">
                    <label class="form-field-label">Сумма работ (₽)</label>
                    <input type="number" name="servicesCost" min="0" class="form-input" value="5000">
                </div>
                <div class="form-field">
                    <label class="form-field-label">Сумма запчастей (₽)</label>
                    <input type="number" name="partsCost" min="0" class="form-input" value="3000">
                </div>
            </div>
            <div class="form-field">
                <label class="form-field-label">Статус оплаты</label>
                <select name="status" class="form-input">
                    <option value="Оплачено">Оплачено</option>
                    <option value="При выдаче">При выдаче</option>
                    <option value="Ожидает">Ожидает</option>
                </select>
            </div>
            <div class="modal-actions">
                <button type="button" class="button button-secondary" data-close-modal>Отмена</button>
                <button type="submit" class="button button-primary">Провести оплату</button>
            </div>
        </form>
    </div>
</div>
