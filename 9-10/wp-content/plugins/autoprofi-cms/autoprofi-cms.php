<?php
/**
 * Plugin Name: АвтоПрофи CMS
 * Description: Информационная система управления автосервисом «АвтоПрофи» на базе WordPress (CPTs, метаполя, REST API, сидинг данных и панель управления).
 * Version: 1.0.0
 * Author: АвтоПрофи
 * Text Domain: autoprofi-cms
 */

if (!defined('ABSPATH')) {
    exit;
}

define('AUTOPROFI_CMS_VERSION', '1.0.0');
define('AUTOPROFI_CMS_PATH', plugin_dir_path(__FILE__));
define('AUTOPROFI_CMS_URL', plugin_dir_url(__FILE__));

require_once AUTOPROFI_CMS_PATH . 'includes/class-autoprofi-cpt.php';
require_once AUTOPROFI_CMS_PATH . 'includes/class-autoprofi-seeder.php';
require_once AUTOPROFI_CMS_PATH . 'includes/class-autoprofi-rest.php';
require_once AUTOPROFI_CMS_PATH . 'includes/class-autoprofi-admin.php';

function autoprofi_cms_init() {
    AutoProfi_CPT::init();
    AutoProfi_REST::init();
    if (is_admin()) {
        AutoProfi_Admin::init();
    }
}
add_action('plugins_loaded', 'autoprofi_cms_init');

register_activation_hook(__FILE__, function () {
    AutoProfi_CPT::register_post_types();
    AutoProfi_Seeder::seed_all();
    flush_rewrite_rules();
});

if (defined('WP_CLI') && WP_CLI) {
    WP_CLI::add_command('autoprofi seed', function ($args, $assoc_args) {
        $force = isset($assoc_args['force']);
        AutoProfi_Seeder::seed_all($force);
        WP_CLI::success('Данные АвтоПрофи успешно инициализированы.');
    });
}
