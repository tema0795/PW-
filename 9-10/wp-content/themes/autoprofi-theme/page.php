<?php
if (!defined('ABSPATH')) {
    exit;
}

get_header();

$slug = get_post_field('post_name', get_queried_object_id());
$allowed_partials = [
    'appointments',
    'clients',
    'vehicles',
    'orders',
    'services',
    'parts',
    'payments',
    'reports',
    'settings',
];

if (in_array($slug, $allowed_partials, true)) {
    get_template_part('template-parts/page', $slug);
} else {
    $subtitles = [
        'calculator' => 'Онлайн-расчёт стоимости обслуживания и запись в автосервис',
        'tracker'    => 'Проверка статуса заказа в реальном времени и программа лояльности',
    ];
    $raw_content = get_post_field('post_content', get_queried_object_id());
    $is_toolkit_page = strpos($raw_content, '[autoprofi_') !== false;
    ?>
    <div class="page-header">
        <div>
            <h1><?php the_title(); ?></h1>
            <?php if (isset($subtitles[$slug])) : ?>
                <p><?php echo esc_html($subtitles[$slug]); ?></p>
            <?php endif; ?>
        </div>
    </div>
    <?php if ($is_toolkit_page) : ?>
        <?php while (have_posts()) : the_post(); the_content(); endwhile; ?>
    <?php else : ?>
        <div class="card" style="padding: 22px;">
            <?php while (have_posts()) : the_post(); the_content(); endwhile; ?>
        </div>
    <?php endif; ?>
    <?php
}

get_footer();
