<?php

if (!defined('ABSPATH')) {
    exit;
}

add_filter('show_admin_bar', '__return_false');

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('html5', ['search-form', 'style', 'script']);
});

add_action('wp_enqueue_scripts', function () {
    $uri = get_template_directory_uri();
    $ver = '1.0.0';

    $styles = [
        'autoprofi-variables'  => '/assets/css/variables.css',
        'autoprofi-layout'     => '/assets/css/layout.css',
        'autoprofi-components' => '/assets/css/components.css',
        'autoprofi-dashboard'  => '/assets/css/dashboard.css',
        'autoprofi-pages'      => '/assets/css/pages.css',
        'autoprofi-responsive' => '/assets/css/responsive.css',
    ];

    $deps = [];
    foreach ($styles as $handle => $path) {
        wp_enqueue_style($handle, $uri . $path, $deps, $ver);
        $deps[] = $handle;
    }
    wp_enqueue_style('autoprofi-style', get_stylesheet_uri(), $deps, $ver);

    wp_enqueue_script('autoprofi-app', $uri . '/assets/js/app.js', [], $ver, true);
    wp_localize_script('autoprofi-app', 'AutoProfiConfig', [
        'restUrl'     => esc_url_raw(rest_url('autoprofi/v1')),
        'nonce'       => wp_create_nonce('autoprofi_action'),
        'homeUrl'     => esc_url_raw(home_url('/')),
        'currentSlug' => is_front_page() ? 'dashboard' : get_post_field('post_name', get_queried_object_id()),
    ]);
});

function autoprofi_nav_items() {
    $open_orders = 0;
    if (class_exists('AutoProfi_REST')) {
        $orders = get_posts(['post_type' => 'ap_order', 'post_status' => 'publish', 'posts_per_page' => -1]);
        foreach ($orders as $order) {
            if (get_post_meta($order->ID, '_ap_status', true) !== 'Архив') {
                $open_orders++;
            }
        }
    }

    $items = [
        ['label' => 'Главная',         'icon' => 'home',     'slug' => '',             'url' => home_url('/')],
        ['label' => 'Запись клиентов', 'icon' => 'calendar', 'slug' => 'appointments', 'url' => home_url('/appointments/')],
        ['label' => 'Клиенты',         'icon' => 'users',    'slug' => 'clients',      'url' => home_url('/clients/')],
        ['label' => 'Автомобили',      'icon' => 'car',      'slug' => 'vehicles',     'url' => home_url('/vehicles/')],
        ['label' => 'Заказы',          'icon' => 'orders',   'slug' => 'orders',       'url' => home_url('/orders/'), 'badge' => $open_orders],
        ['label' => 'Работы',          'icon' => 'work',     'slug' => 'services',     'url' => home_url('/services/')],
        ['label' => 'Запчасти',        'icon' => 'parts',    'slug' => 'parts',        'url' => home_url('/parts/')],
        ['label' => 'Оплата',          'icon' => 'payment',  'slug' => 'payments',     'url' => home_url('/payments/')],
        ['label' => 'Отчёты',          'icon' => 'reports',  'slug' => 'reports',      'url' => home_url('/reports/')],
    ];

    if (shortcode_exists('autoprofi_calculator')) {
        $items[] = ['label' => 'Калькулятор ТО', 'icon' => 'plus', 'slug' => 'calculator', 'url' => home_url('/calculator/')];
    }
    if (shortcode_exists('autoprofi_order_status')) {
        $items[] = ['label' => 'Статус ремонта', 'icon' => 'search', 'slug' => 'tracker', 'url' => home_url('/tracker/')];
    }

    $items[] = ['label' => 'Настройки', 'icon' => 'settings', 'slug' => 'settings', 'url' => home_url('/settings/')];
    return $items;
}

function autoprofi_format_rub($amount) {
    return number_format((int) $amount, 0, ',', ' ') . ' ₽';
}

function autoprofi_today_ru() {
    $months = [
        1 => 'января', 2 => 'февраля', 3 => 'марта', 4 => 'апреля',
        5 => 'мая', 6 => 'июня', 7 => 'июля', 8 => 'августа',
        9 => 'сентября', 10 => 'октября', 11 => 'ноября', 12 => 'декабря',
    ];
    $day = (int) current_time('j');
    $month = $months[(int) current_time('n')] ?? '';
    $year = current_time('Y');
    return "{$day} {$month} {$year} г.";
}
