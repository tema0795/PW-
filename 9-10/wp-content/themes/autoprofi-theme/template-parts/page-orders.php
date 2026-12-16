<?php
if (!defined('ABSPATH')) {
    exit;
}
$initial_search = isset($_GET['search']) ? sanitize_text_field(wp_unslash($_GET['search'])) : '';
$req = new WP_REST_Request('GET', '/autoprofi/v1/orders');
if ($initial_search !== '') {
    $req->set_param('search', $initial_search);
}
$data = AutoProfi_REST::get_orders($req)->get_data();
$orders = $data['orders'] ?? [];
$tabs = $data['tabs'] ?? [];
?>
<div class="page-header">
    <div>
        <h1>Заказы</h1>
        <p data-subtitle><?php echo esc_html((string) count($orders)); ?> заказов в списке</p>
    </div>
    <button type="button" class="button button-primary" data-open-modal="modal-order">
        <?php echo autoprofi_icon('plus', 15); ?>
        Новый заказ
    </button>
</div>

<div class="mini-tabs" data-order-tabs>
    <?php foreach ($tabs as $idx => $tab) : ?>
        <button type="button" class="<?php echo $idx === 0 ? 'active' : ''; ?>" data-tab="<?php echo esc_attr($tab['label']); ?>">
            <?php echo esc_html($tab['label']); ?> <span><?php echo esc_html((string) $tab['count']); ?></span>
        </button>
    <?php endforeach; ?>
</div>

<div class="card" data-list-section="orders">
    <div class="toolbar">
        <div class="search">
            <?php echo autoprofi_icon('search', 16); ?>
            <input type="text" placeholder="Номер, клиент или автомобиль" data-search-input value="<?php echo esc_attr($initial_search); ?>">
        </div>
        <div class="filter-group">
            <select class="select" data-filter-select aria-label="Статус заказа">
                <?php foreach ($tabs as $tab) : ?>
                    <option value="<?php echo esc_attr($tab['label']); ?>"><?php echo esc_html($tab['label']); ?></option>
                <?php endforeach; ?>
            </select>
        </div>
    </div>
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>Заказ</th>
                    <th>Клиент</th>
                    <th>Автомобиль</th>
                    <th>Работы</th>
                    <th>Сумма</th>
                    <th>Статус</th>
                    <th>Документ</th>
                </tr>
            </thead>
            <tbody data-table-body>
                <?php if (empty($orders)) : ?>
                    <tr><td colspan="7" class="empty-state">Заказы не найдены</td></tr>
                <?php else : ?>
                    <?php foreach ($orders as $o) : ?>
                        <tr>
                            <td><b class="order-number"><?php echo esc_html($o['orderNumber']); ?></b></td>
                            <td><?php echo esc_html($o['client']); ?></td>
                            <td><?php echo esc_html($o['car']); ?></td>
                            <td><?php echo esc_html($o['service']); ?></td>
                            <td><?php echo esc_html(autoprofi_format_rub($o['amount'])); ?></td>
                            <td><?php echo autoprofi_status_badge($o['status'], $o['statusType']); ?></td>
                            <td>
                                <?php if (!empty($o['printUrl'])) : ?>
                                    <a href="<?php echo esc_url($o['printUrl']); ?>" target="_blank" class="button button-secondary ap-print-btn">Печать ЗН</a>
                                <?php else : ?>
                                    —
                                <?php endif; ?>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<div class="modal-overlay" id="modal-order" hidden role="dialog" aria-modal="true" aria-labelledby="modal-order-title">
    <div class="modal-dialog">
        <div class="modal-header">
            <h3 id="modal-order-title">Создать заказ-наряд</h3>
            <button type="button" class="button button-ghost" data-close-modal aria-label="Закрыть">✕</button>
        </div>
        <form class="modal-form" data-entity="orders">
            <div class="alert-banner error" hidden></div>
            <div class="form-field">
                <label class="form-field-label">Клиент</label>
                <input type="text" name="client" required class="form-input" placeholder="Алексей Морозов">
            </div>
            <div class="form-field">
                <label class="form-field-label">Автомобиль</label>
                <input type="text" name="car" required class="form-input" placeholder="BMW X3 · А777МР">
            </div>
            <div class="form-field">
                <label class="form-field-label">Работы / Услуга</label>
                <input type="text" name="service" required class="form-input" placeholder="Плановое ТО">
            </div>
            <div class="form-field">
                <label class="form-field-label">Сумма (₽)</label>
                <input type="number" name="amount" required min="0" class="form-input" value="15000">
            </div>
            <div class="form-field">
                <label class="form-field-label">Статус</label>
                <select name="status" class="form-input">
                    <option value="В работе">В работе</option>
                    <option value="Согласование">Согласование</option>
                    <option value="Ожидает запчасть">Ожидает запчасть</option>
                    <option value="Готов">Готов</option>
                </select>
            </div>
            <div class="modal-actions">
                <button type="button" class="button button-secondary" data-close-modal>Отмена</button>
                <button type="submit" class="button button-primary">Создать заказ</button>
            </div>
        </form>
    </div>
</div>
