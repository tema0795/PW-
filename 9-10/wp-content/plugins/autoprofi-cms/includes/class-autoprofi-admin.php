<?php

if (!defined('ABSPATH')) {
    exit;
}

class AutoProfi_Admin {

    public static function init() {
        add_action('admin_menu', [__CLASS__, 'register_menu']);
    }

    public static function register_menu() {
        add_menu_page(
            'АвтоПрофи CMS',
            'АвтоПрофи',
            'manage_options',
            'autoprofi-dashboard',
            [__CLASS__, 'render_dashboard_page'],
            'dashicons-car',
            3
        );

        add_submenu_page(
            'autoprofi-dashboard',
            'Сводка АвтоПрофи',
            'Сводка',
            'manage_options',
            'autoprofi-dashboard',
            [__CLASS__, 'render_dashboard_page']
        );

        add_submenu_page(
            'autoprofi-dashboard',
            'Настройки автосервиса',
            'Настройки сервиса',
            'manage_options',
            'autoprofi-settings',
            [__CLASS__, 'render_settings_page']
        );
    }

    public static function render_dashboard_page() {
        if (isset($_POST['autoprofi_reseed']) && check_admin_referer('autoprofi_reseed_action')) {
            AutoProfi_Seeder::seed_all(true);
            echo '<div class="notice notice-success"><p>Демонстрационные данные АвтоПрофи успешно пересозданы.</p></div>';
        }

        $counts = [
            'Записи клиентов' => wp_count_posts('ap_appointment')->publish ?? 0,
            'Заказы-наряды'   => wp_count_posts('ap_order')->publish ?? 0,
            'Клиенты'         => wp_count_posts('ap_client')->publish ?? 0,
            'Автомобили'      => wp_count_posts('ap_vehicle')->publish ?? 0,
            'Услуги / Работы' => wp_count_posts('ap_service')->publish ?? 0,
            'Запчасти'        => wp_count_posts('ap_part')->publish ?? 0,
            'Оплаты'          => wp_count_posts('ap_payment')->publish ?? 0,
        ];
        ?>
        <div class="wrap">
            <h1>АвтоПрофи CMS — Панель управления</h1>
            <p>Информационная система управления автосервисом на базе WordPress.</p>

            <div style="display:flex;gap:12px;margin:16px 0;">
                <a href="<?php echo esc_url(home_url('/')); ?>" class="button button-primary">Открыть веб-приложение АвтоПрофи</a>
                <a href="<?php echo esc_url(rest_url('autoprofi/v1/dashboard/stats')); ?>" class="button">REST API (Dashboard JSON)</a>
                <a href="<?php echo esc_url(admin_url('admin.php?page=autoprofi-settings')); ?>" class="button">Настройки сервиса</a>
            </div>

            <table class="widefat striped" style="max-width:720px;margin-top:16px;">
                <thead>
                    <tr>
                        <th>Раздел CMS</th>
                        <th>Записей в БД</th>
                        <th>Управление</th>
                    </tr>
                </thead>
                <tbody>
                    <?php
                    $slugs = [
                        'Записи клиентов' => 'ap_appointment',
                        'Заказы-наряды'   => 'ap_order',
                        'Клиенты'         => 'ap_client',
                        'Автомобили'      => 'ap_vehicle',
                        'Услуги / Работы' => 'ap_service',
                        'Запчасти'        => 'ap_part',
                        'Оплаты'          => 'ap_payment',
                    ];
                    foreach ($counts as $label => $count) :
                        $post_type = $slugs[$label];
                        ?>
                        <tr>
                            <td><strong><?php echo esc_html($label); ?></strong></td>
                            <td><?php echo esc_html((string) $count); ?></td>
                            <td><a href="<?php echo esc_url(admin_url('edit.php?post_type=' . $post_type)); ?>">Открыть список</a></td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>

            <form method="post" style="margin-top:24px;">
                <?php wp_nonce_field('autoprofi_reseed_action'); ?>
                <button type="submit" name="autoprofi_reseed" value="1" class="button button-secondary" onclick="return confirm('Перезаписать демонстрационные данные АвтоПрофи?');">
                    Восстановить демо-данные
                </button>
            </form>
        </div>
        <?php
    }

    public static function render_settings_page() {
        $defaults = [
            'companyName'     => 'АвтоПрофи Сервис',
            'phone'           => '+7 (495) 120-45-60',
            'address'         => 'Москва, ул. Автозаводская, 18',
            'scheduleWeekday' => '08:00 — 20:00',
            'scheduleWeekend' => '09:00 — 18:00',
        ];
        if (isset($_POST['autoprofi_save_settings']) && check_admin_referer('autoprofi_settings_action')) {
            $updated = [
                'companyName'     => sanitize_text_field($_POST['companyName'] ?? $defaults['companyName']),
                'phone'           => sanitize_text_field($_POST['phone'] ?? $defaults['phone']),
                'address'         => sanitize_text_field($_POST['address'] ?? $defaults['address']),
                'scheduleWeekday' => sanitize_text_field($_POST['scheduleWeekday'] ?? $defaults['scheduleWeekday']),
                'scheduleWeekend' => sanitize_text_field($_POST['scheduleWeekend'] ?? $defaults['scheduleWeekend']),
            ];
            update_option('autoprofi_settings', $updated);
            echo '<div class="notice notice-success"><p>Настройки автосервиса сохранены.</p></div>';
        }
        $settings = wp_parse_args(get_option('autoprofi_settings', []), $defaults);
        ?>
        <div class="wrap">
            <h1>Настройки автосервиса «АвтоПрофи»</h1>
            <form method="post">
                <?php wp_nonce_field('autoprofi_settings_action'); ?>
                <table class="form-table">
                    <tr>
                        <th><label for="companyName">Название</label></th>
                        <td><input id="companyName" name="companyName" type="text" class="regular-text" value="<?php echo esc_attr($settings['companyName']); ?>"></td>
                    </tr>
                    <tr>
                        <th><label for="phone">Телефон</label></th>
                        <td><input id="phone" name="phone" type="text" class="regular-text" value="<?php echo esc_attr($settings['phone']); ?>"></td>
                    </tr>
                    <tr>
                        <th><label for="address">Адрес</label></th>
                        <td><input id="address" name="address" type="text" class="large-text" value="<?php echo esc_attr($settings['address']); ?>"></td>
                    </tr>
                    <tr>
                        <th><label for="scheduleWeekday">Понедельник — пятница</label></th>
                        <td><input id="scheduleWeekday" name="scheduleWeekday" type="text" class="regular-text" value="<?php echo esc_attr($settings['scheduleWeekday']); ?>"></td>
                    </tr>
                    <tr>
                        <th><label for="scheduleWeekend">Суббота — воскресенье</label></th>
                        <td><input id="scheduleWeekend" name="scheduleWeekend" type="text" class="regular-text" value="<?php echo esc_attr($settings['scheduleWeekend']); ?>"></td>
                    </tr>
                </table>
                <p class="submit">
                    <button type="submit" name="autoprofi_save_settings" value="1" class="button button-primary">Сохранить настройки</button>
                </p>
            </form>
        </div>
        <?php
    }
}
