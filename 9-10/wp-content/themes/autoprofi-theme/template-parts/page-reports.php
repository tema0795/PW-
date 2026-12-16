<?php
if (!defined('ABSPATH')) {
    exit;
}
$period = isset($_GET['period']) && $_GET['period'] === 'quarter' ? 'quarter' : 'year';
$req = new WP_REST_Request('GET', '/autoprofi/v1/dashboard/reports');
$req->set_param('period', $period);
$report = AutoProfi_REST::get_reports($req)->get_data();
$summary = $report['summary'];
$bars = $report['monthlyRevenueBars'];
$labels = $report['monthLabels'];
?>
<div class="page-header">
    <div>
        <h1>Отчёты</h1>
        <p>Ключевые показатели работы сервиса</p>
    </div>
    <button type="button" class="button button-primary" id="ap-download-report">
        <?php echo autoprofi_icon('plus', 15); ?>
        Скачать отчёт
    </button>
</div>

<div class="stats-grid three">
    <div class="card stat-card">
        <div class="stat-copy">
            <p>Выручка за июнь</p>
            <strong id="report-revenue-month"><?php echo esc_html($summary['revenueMonth']); ?></strong>
            <span class="positive"><?php echo esc_html($summary['revenueGrowth']); ?></span>
        </div>
    </div>
    <div class="card stat-card">
        <div class="stat-copy">
            <p>Средний чек</p>
            <strong id="report-avg-bill"><?php echo esc_html($summary['averageBill']); ?></strong>
            <span class="positive"><?php echo esc_html($summary['averageBillGrowth']); ?></span>
        </div>
    </div>
    <div class="card stat-card">
        <div class="stat-copy">
            <p>Загрузка сервиса</p>
            <strong id="report-occupancy"><?php echo esc_html($summary['occupancyRate']); ?></strong>
            <span><?php echo esc_html($summary['occupancyTarget']); ?></span>
        </div>
    </div>
</div>

<div class="card chart-card" id="ap-reports-chart" data-period="<?php echo esc_attr($period); ?>">
    <div class="card-header">
        <div>
            <h2>Динамика выручки</h2>
            <p id="ap-reports-period-label"><?php echo $period === 'quarter' ? 'Последние 3 месяца, тыс. ₽' : 'Последние 12 месяцев, тыс. ₽'; ?></p>
        </div>
        <select class="select" id="ap-reports-period-select" aria-label="Период отчёта">
            <option value="year" <?php selected($period, 'year'); ?>>За год</option>
            <option value="quarter" <?php selected($period, 'quarter'); ?>>За квартал</option>
        </select>
    </div>
    <div class="chart">
        <div class="chart-grid">
            <span>1 200</span>
            <span>900</span>
            <span>600</span>
            <span>300</span>
        </div>
        <div class="bars" id="ap-reports-bars">
            <?php foreach ($bars as $i => $h) : ?>
                <div class="bar-column">
                    <div class="bar" style="height: <?php echo esc_attr((string) ($h * 1.65)); ?>px"></div>
                    <span><?php echo esc_html($labels[$i] ?? ''); ?></span>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</div>
