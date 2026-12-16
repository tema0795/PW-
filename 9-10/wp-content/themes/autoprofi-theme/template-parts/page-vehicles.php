<?php
if (!defined('ABSPATH')) {
    exit;
}
$req = new WP_REST_Request('GET', '/autoprofi/v1/vehicles');
$vehicles = AutoProfi_REST::get_vehicles($req)->get_data();
?>
<div class="page-header">
    <div>
        <h1>Автомобили</h1>
        <p data-subtitle><?php echo esc_html((string) count($vehicles)); ?> автомобилей в реестре</p>
    </div>
    <button type="button" class="button button-primary" data-open-modal="modal-vehicle">
        <?php echo autoprofi_icon('plus', 15); ?>
        Добавить автомобиль
    </button>
</div>

<div class="card" data-list-section="vehicles">
    <div class="toolbar">
        <div class="search">
            <?php echo autoprofi_icon('search', 16); ?>
            <input type="text" placeholder="Марка, модель, номер или владелец" data-search-input>
        </div>
        <div class="filter-group">
            <select class="select" data-filter-select aria-label="Статус автомобиля">
                <option value="Все автомобили">Все автомобили</option>
                <option value="В сервисе">В сервисе</option>
                <option value="Ожидает">Ожидает</option>
                <option value="Готов">Готов</option>
            </select>
        </div>
    </div>
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>Автомобиль</th>
                    <th>Госномер</th>
                    <th>Владелец</th>
                    <th>Последний визит</th>
                    <th>История</th>
                    <th>Статус</th>
                </tr>
            </thead>
            <tbody data-table-body>
                <?php if (empty($vehicles)) : ?>
                    <tr><td colspan="6" class="empty-state">Автомобили не найдены</td></tr>
                <?php else : ?>
                    <?php foreach ($vehicles as $v) : ?>
                        <tr>
                            <td>
                                <div class="vehicle-cell">
                                    <span class="car-icon"><?php echo autoprofi_icon('car'); ?></span>
                                    <div class="two-line">
                                        <b><?php echo esc_html($v['model']); ?></b>
                                        <span><?php echo esc_html($v['details'] ?: '—'); ?></span>
                                    </div>
                                </div>
                            </td>
                            <td><?php echo esc_html($v['plate']); ?></td>
                            <td><?php echo esc_html($v['owner']); ?></td>
                            <td><?php echo esc_html($v['lastVisit']); ?></td>
                            <td><?php echo esc_html((string) $v['repairsCount']); ?> ремонтов</td>
                            <td><?php echo autoprofi_status_badge($v['status'], $v['statusType']); ?></td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<div class="modal-overlay" id="modal-vehicle" hidden role="dialog" aria-modal="true" aria-labelledby="modal-vehicle-title">
    <div class="modal-dialog">
        <div class="modal-header">
            <h3 id="modal-vehicle-title">Добавить автомобиль в базу</h3>
            <button type="button" class="button button-ghost" data-close-modal aria-label="Закрыть">✕</button>
        </div>
        <form class="modal-form" data-entity="vehicles">
            <div class="alert-banner error" hidden></div>
            <div class="form-field">
                <label class="form-field-label">Марка и модель</label>
                <input type="text" name="model" required class="form-input" placeholder="Porsche Macan">
            </div>
            <div class="form-field">
                <label class="form-field-label">Характеристики (год, двигатель, пробег)</label>
                <input type="text" name="details" class="form-input" placeholder="2021 · Бензин · 42 000 км">
            </div>
            <div class="form-field">
                <label class="form-field-label">Госномер</label>
                <input type="text" name="plate" required class="form-input" placeholder="У777УУ 777">
            </div>
            <div class="form-field">
                <label class="form-field-label">Владелец</label>
                <input type="text" name="owner" required class="form-input" placeholder="Сергей Смирнов">
            </div>
            <div class="form-field">
                <label class="form-field-label">Статус</label>
                <select name="status" class="form-input">
                    <option value="В сервисе">В сервисе</option>
                    <option value="Ожидает">Ожидает</option>
                    <option value="Готов">Готов</option>
                </select>
            </div>
            <div class="modal-actions">
                <button type="button" class="button button-secondary" data-close-modal>Отмена</button>
                <button type="submit" class="button button-primary">Добавить</button>
            </div>
        </form>
    </div>
</div>
