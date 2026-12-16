<?php
if (!defined('ABSPATH')) {
    exit;
}
$req = new WP_REST_Request('GET', '/autoprofi/v1/services');
$services = AutoProfi_REST::get_services($req)->get_data();
?>
<div class="page-header">
    <div>
        <h1>Работы</h1>
        <p>Каталог услуг и нормо-часов</p>
    </div>
    <button type="button" class="button button-primary" data-open-modal="modal-service">
        <?php echo autoprofi_icon('plus', 15); ?>
        Добавить работу
    </button>
</div>

<div class="card" data-list-section="services">
    <div class="toolbar">
        <div class="search">
            <?php echo autoprofi_icon('search', 16); ?>
            <input type="text" placeholder="Поиск в разделе «Работы»" data-search-input>
        </div>
        <div class="filter-group">
            <select class="select" data-filter-select aria-label="Категория услуг">
                <option value="Все категории">Все категории</option>
                <option value="ТО">ТО</option>
                <option value="Диагностика">Диагностика</option>
                <option value="Тормозная система">Тормозная система</option>
                <option value="Рулевое управление">Рулевое управление</option>
            </select>
        </div>
    </div>
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>Наименование</th>
                    <th>Категория</th>
                    <th>Нормо-часы</th>
                    <th>Цена</th>
                    <th>Статус</th>
                </tr>
            </thead>
            <tbody data-table-body>
                <?php if (empty($services)) : ?>
                    <tr><td colspan="5" class="empty-state">Услуги не найдены</td></tr>
                <?php else : ?>
                    <?php foreach ($services as $s) : ?>
                        <tr>
                            <td><?php echo esc_html($s['name']); ?></td>
                            <td><?php echo esc_html($s['category']); ?></td>
                            <td><?php echo esc_html(str_replace('.', ',', number_format((float) $s['normHours'], 1)) . ' ч'); ?></td>
                            <td><?php echo esc_html(autoprofi_format_rub($s['price'])); ?></td>
                            <td><?php echo autoprofi_status_badge($s['status'], $s['statusType']); ?></td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<div class="modal-overlay" id="modal-service" hidden role="dialog" aria-modal="true" aria-labelledby="modal-service-title">
    <div class="modal-dialog">
        <div class="modal-header">
            <h3 id="modal-service-title">Добавить работу / услугу</h3>
            <button type="button" class="button button-ghost" data-close-modal aria-label="Закрыть">✕</button>
        </div>
        <form class="modal-form" data-entity="services">
            <div class="alert-banner error" hidden></div>
            <div class="form-field">
                <label class="form-field-label">Наименование услуги</label>
                <input type="text" name="name" required class="form-input" placeholder="Компьютерная диагностика">
            </div>
            <div class="form-field">
                <label class="form-field-label">Категория</label>
                <input type="text" name="category" required class="form-input" value="ТО" placeholder="Диагностика">
            </div>
            <div class="form-field">
                <label class="form-field-label">Нормо-часы</label>
                <input type="number" step="0.1" name="normHours" required min="0.1" class="form-input" value="1.0">
            </div>
            <div class="form-field">
                <label class="form-field-label">Стоимость (₽)</label>
                <input type="number" name="price" required min="0" class="form-input" value="3000">
            </div>
            <div class="modal-actions">
                <button type="button" class="button button-secondary" data-close-modal>Отмена</button>
                <button type="submit" class="button button-primary">Сохранить</button>
            </div>
        </form>
    </div>
</div>
