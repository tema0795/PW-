<?php
/**
 * Plugin Name: АвтоПрофи Toolkit (Калькулятор, Документы, Трекер и Лояльность)
 * Description: Расширение для системы «АвтоПрофи CMS»: интерактивный калькулятор ТО и онлайн-запись [autoprofi_calculator], печать заказ-нарядов и актов с QR-кодом, трекер готовности авто [autoprofi_order_status] и программа лояльности.
 * Version: 1.0.0
 * Author: АвтоПрофи
 * Text Domain: autoprofi-toolkit
 */

if (!defined('ABSPATH')) {
    exit;
}

define('AUTOPROFI_TOOLKIT_VERSION', '1.0.0');
define('AUTOPROFI_TOOLKIT_PATH', plugin_dir_path(__FILE__));
define('AUTOPROFI_TOOLKIT_URL', plugin_dir_url(__FILE__));

require_once AUTOPROFI_TOOLKIT_PATH . 'includes/class-toolkit-admin.php';
require_once AUTOPROFI_TOOLKIT_PATH . 'includes/class-toolkit-calculator.php';
require_once AUTOPROFI_TOOLKIT_PATH . 'includes/class-toolkit-order-docs.php';
require_once AUTOPROFI_TOOLKIT_PATH . 'includes/class-toolkit-client-tracker.php';

function autoprofi_toolkit_get_options() {
    $defaults = [
        'online_discount'     => 5,
        'norm_hour_coeff'     => 1.0,
        'inn'                 => '7725098765',
        'kpp'                 => '772501001',
        'ogrn'                => '1187746001234',
        'director'            => 'Ковалёв А. С.',
        'warranty_text'       => 'Гарантия на выполненные работы составляет 6 месяцев или 10 000 км пробега, на установленные оригинальные запчасти — 12 месяцев.',
        'silver_visits'       => 5,
        'silver_discount'     => 5,
        'gold_visits'         => 10,
        'gold_discount'       => 10,
    ];
    $saved = get_option('autoprofi_toolkit_options', []);
    return wp_parse_args(is_array($saved) ? $saved : [], $defaults);
}

add_action('plugins_loaded', function () {
    AutoProfi_Toolkit_Admin::init();
    AutoProfi_Toolkit_Calculator::init();
    AutoProfi_Toolkit_Order_Docs::init();
    AutoProfi_Toolkit_Client_Tracker::init();
});

add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style(
        'autoprofi-toolkit-css',
        AUTOPROFI_TOOLKIT_URL . 'assets/css/toolkit.css',
        [],
        AUTOPROFI_TOOLKIT_VERSION
    );
    wp_enqueue_script(
        'autoprofi-toolkit-js',
        AUTOPROFI_TOOLKIT_URL . 'assets/js/toolkit.js',
        [],
        AUTOPROFI_TOOLKIT_VERSION,
        true
    );
    $opts = autoprofi_toolkit_get_options();
    wp_localize_script('autoprofi-toolkit-js', 'AutoProfiToolkitConfig', [
        'restUrl'        => esc_url_raw(rest_url('autoprofi-toolkit/v1')),
        'nonce'          => wp_create_nonce('autoprofi_toolkit_action'),
        'homeUrl'        => esc_url_raw(home_url('/')),
        'onlineDiscount' => (float) $opts['online_discount'],
        'normCoeff'      => (float) $opts['norm_hour_coeff'],
    ]);
});

register_activation_hook(__FILE__, function () {
    if (get_option('autoprofi_toolkit_options') === false) {
        update_option('autoprofi_toolkit_options', autoprofi_toolkit_get_options());
    }
});
