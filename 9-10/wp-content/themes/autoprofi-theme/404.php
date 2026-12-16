<?php
if (!defined('ABSPATH')) {
    exit;
}
get_header();
?>
<div class="page-header">
    <div>
        <h1>Страница не найдена (404)</h1>
        <p>Запрошенный раздел отсутствует в системе «АвтоПрофи»</p>
    </div>
    <a href="<?php echo esc_url(home_url('/')); ?>" class="button button-primary">
        На главную
    </a>
</div>
<?php get_footer(); ?>
