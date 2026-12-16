<?php
if (!defined('ABSPATH')) {
    exit;
}
$req = new WP_REST_Request('GET', '/autoprofi/v1/parts');
$data = AutoProfi_REST::get_parts($req)->get_data();
$parts = $data['parts'] ?? [];
$total_count = $data['totalCount'] ?? count($parts);
$low_stock_count = $data['lowStockCount'] ?? 0;
?>
<div class="page-header">
    <div>
        <h1>Запчасти</h1>
        <p data-subtitle><?php echo esc_html("{$total_count} позиций · {$low_stock_count} позиций заканчиваются"); ?></p>
    </div>
    <button type="button" class="button button-primary" data-open-modal="modal-part">
        <?php echo autoprofi_icon('plus', 15); ?>
        Добавить запчасть
    </button>
</div>

<div class="card" data-list-section="parts">
    <div class="toolbar">
        <div class="search">
            <?php echo autoprofi_icon('search', 16); ?>
            <input type="text" placeholder="Поиск в разделе «Запчасти»" data-search-input>
        </div>
        <div class="filter-group">
            <select class="select" data-filter-select aria-label="Статус запчасти">
                <option value="Все категории">Все категории</option>
                <option value="В наличии">В наличии</option>
                <option value="Заканчивается">Заканчивается</option>
                <option value="Нет в наличии">Нет в наличии</option>
            </select>
        </div>
    </div>
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>Артикул</th>
                    <th>Наименование</th>
                    <th>Бренд</th>
                    <th>Остаток</th>
                    <th>Цена</th>
                    <th>Статус</th>
                </tr>
            </thead>
            <tbody data-table-body>
                <?php if (empty($parts)) : ?>
                    <tr><td colspan="6" class="empty-state">Запчасти не найдены</td></tr>
                <?php else : ?>
                    <?php foreach ($parts as $p) : ?>
                        <tr>
                            <td><?php echo esc_html($p['article']); ?></td>
                            <td><?php echo esc_html($p['name']); ?></td>
                            <td><?php echo esc_html($p['brand']); ?></td>
                            <td><?php echo esc_html($p['quantity'] . ' ' . $p['unit']); ?></td>
                            <td><?php echo esc_html(autoprofi_format_rub($p['price'])); ?></td>
                            <td><?php echo autoprofi_status_badge($p['status'], $p['statusType']); ?></td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<div class="modal-overlay" id="modal-part" hidden role="dialog" aria-modal="true" aria-labelledby="modal-part-title">
    <div class="modal-dialog">
        <div class="modal-header">
            <h3 id="modal-part-title">Добавить запчасть на склад</h3>
            <button type="button" class="button button-ghost" data-close-modal aria-label="Закрыть">✕</button>
        </div>
        <form class="modal-form" data-entity="parts">
            <div class="alert-banner error" hidden></div>
            <div class="form-field">
                <label class="form-field-label">Артикул</label>
                <input type="text" name="article" required class="form-input" placeholder="BP-9901">
            </div>
            <div class="form-field">
                <label class="form-field-label">Наименование</label>
                <input type="text" name="name" required class="form-input" placeholder="Свечи зажигания иридиевые">
            </div>
            <div class="form-field">
                <label class="form-field-label">Бренд</label>
                <input type="text" name="brand" required class="form-input" placeholder="NGK">
            </div>
            <div class="form-row-2">
                <div class="form-field">
                    <label class="form-field-label">Количество</label>
                    <input type="number" name="quantity" required min="0" class="form-input" value="10">
                </div>
                <div class="form-field">
                    <label class="form-field-label">Ед. измерения</label>
                    <input type="text" name="unit" required class="form-input" value="шт." placeholder="шт.">
                </div>
            </div>
            <div class="form-field">
                <label class="form-field-label">Цена продажи (₽)</label>
                <input type="number" name="price" required min="0" class="form-input" value="2500">
            </div>
            <div class="modal-actions">
                <button type="button" class="button button-secondary" data-close-modal>Отмена</button>
                <button type="submit" class="button button-primary">Добавить запчасть</button>
            </div>
        </form>
    </div>
</div>
