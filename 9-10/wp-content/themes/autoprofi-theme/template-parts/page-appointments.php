<?php
if (!defined('ABSPATH')) {
    exit;
}
$req = new WP_REST_Request('GET', '/autoprofi/v1/appointments');
$appointments = AutoProfi_REST::get_appointments($req)->get_data();
?>
<div class="page-header">
    <div>
        <h1>Запись клиентов</h1>
        <p>Расписание сервиса и загрузка мастеров</p>
    </div>
    <button type="button" class="button button-primary" data-open-modal="modal-appointment">
        <?php echo autoprofi_icon('plus', 15); ?>
        Новая запись
    </button>
</div>

<div class="card" data-list-section="appointments">
    <div class="toolbar">
        <div class="search">
            <?php echo autoprofi_icon('search', 16); ?>
            <input type="text" placeholder="Поиск в разделе «Запись клиентов»" data-search-input>
        </div>
        <div class="filter-group">
            <select class="select" aria-label="Фильтр" disabled>
                <option>Все категории</option>
            </select>
        </div>
    </div>
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>Время</th>
                    <th>Клиент</th>
                    <th>Автомобиль</th>
                    <th>Услуга</th>
                    <th>Мастер</th>
                    <th>Статус</th>
                </tr>
            </thead>
            <tbody data-table-body>
                <?php if (empty($appointments)) : ?>
                    <tr><td colspan="6" class="empty-state">Записи не найдены</td></tr>
                <?php else : ?>
                    <?php foreach ($appointments as $a) : ?>
                        <tr>
                            <td><b><?php echo esc_html($a['time']); ?></b></td>
                            <td><?php echo esc_html($a['client']); ?></td>
                            <td><?php echo esc_html($a['car']); ?></td>
                            <td><?php echo esc_html($a['service']); ?></td>
                            <td><?php echo esc_html($a['master']); ?></td>
                            <td><?php echo autoprofi_status_badge($a['status'], $a['statusType']); ?></td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<?php get_template_part('template-parts/modal-appointment'); ?>
