<?php
if (!defined('ABSPATH')) {
    exit;
}
get_header();

$dashboard = AutoProfi_REST::get_dashboard_stats()->get_data();
$user_name = $dashboard['user'] ?? 'Александр';
$stats = $dashboard['stats'] ?? [];
$appointments = $dashboard['appointments'] ?? [];
$attention_items = $dashboard['attentionItems'] ?? [];
?>

<div class="page-header">
    <div>
        <h1>Добрый день, <?php echo esc_html($user_name); ?></h1>
        <p>Сводка по автосервису · Сегодня запланировано визитов</p>
    </div>
    <button type="button" class="button button-primary" data-open-modal="modal-appointment">
        <?php echo autoprofi_icon('plus', 15); ?>
        Новая запись
    </button>
</div>

<div class="stats-grid" id="dashboard-stats">
    <?php foreach ($stats as $stat) : ?>
        <div class="card stat-card">
            <div class="stat-icon<?php echo ($stat['icon'] ?? '') === 'check' ? ' success' : ''; ?>">
                <?php echo autoprofi_icon($stat['icon'] ?? 'calendar'); ?>
            </div>
            <div class="stat-copy">
                <p><?php echo esc_html($stat['label']); ?></p>
                <strong><?php echo esc_html($stat['value']); ?></strong>
                <span><?php echo esc_html($stat['note']); ?></span>
            </div>
        </div>
    <?php endforeach; ?>
</div>

<div class="dashboard-grid">
    <div class="card appointments-card">
        <div class="card-header">
            <div>
                <h2>Ближайшие записи</h2>
                <p>Расписание на сегодня</p>
            </div>
            <a href="<?php echo esc_url(home_url('/appointments/')); ?>" class="button button-ghost">
                Все записи <?php echo autoprofi_icon('arrow', 15); ?>
            </a>
        </div>
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Время</th>
                        <th>Клиент и автомобиль</th>
                        <th>Услуга</th>
                        <th>Мастер</th>
                        <th>Статус</th>
                    </tr>
                </thead>
                <tbody id="dashboard-appointments-tbody">
                    <?php if (empty($appointments)) : ?>
                        <tr><td colspan="5" class="empty-state">Записи отсутствуют</td></tr>
                    <?php else : ?>
                        <?php foreach ($appointments as $a) : ?>
                            <tr>
                                <td><b><?php echo esc_html($a['time']); ?></b></td>
                                <td>
                                    <div class="two-line">
                                        <b><?php echo esc_html($a['client']); ?></b>
                                        <span><?php echo esc_html($a['car']); ?></span>
                                    </div>
                                </td>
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

    <div class="card attention-card">
        <div class="card-header">
            <div>
                <h2>Требует внимания</h2>
                <p><?php echo esc_html((string) count($attention_items)); ?> актуальные задачи</p>
            </div>
        </div>
        <div class="attention-list">
            <?php foreach ($attention_items as $item) : ?>
                <div class="attention-item <?php echo esc_attr($item['type']); ?>">
                    <span class="attention-icon">
                        <?php echo autoprofi_icon($item['icon'] ?? 'bell'); ?>
                    </span>
                    <div>
                        <b><?php echo esc_html($item['title']); ?></b>
                        <p><?php echo esc_html($item['subtitle']); ?></p>
                        <small><?php echo esc_html($item['time']); ?></small>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</div>

<?php get_template_part('template-parts/modal-appointment'); ?>
<?php get_footer(); ?>
