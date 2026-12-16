<?php

if (!defined('ABSPATH')) {
    exit;
}

class AutoProfi_Toolkit_Admin {

    public static function init() {
        add_action('admin_menu', [__CLASS__, 'register_menu'], 20);
        add_action('admin_init', [__CLASS__, 'register_settings']);
        add_action('wp_dashboard_setup', [__CLASS__, 'register_dashboard_widget']);
    }

    public static function register_menu() {
        $parent = post_type_exists('ap_order') ? 'autoprofi-dashboard' : 'options-general.php';
        add_submenu_page(
            $parent,
            'Модули АвтоПрофи Toolkit',
            'Калькулятор, Документы и Лояльность',
            'manage_options',
            'autoprofi-toolkit-settings',
            [__CLASS__, 'render_settings_page']
        );
    }

    public static function register_settings() {
        register_setting('autoprofi_toolkit_group', 'autoprofi_toolkit_options', [
            'type'              => 'array',
            'sanitize_callback' => [__CLASS__, 'sanitize_options'],
        ]);
    }

    public static function sanitize_options($input) {
        $defaults = autoprofi_toolkit_get_options();
        return [
            'online_discount' => max(0, min(50, (float) ($input['online_discount'] ?? $defaults['online_discount']))),
            'norm_hour_coeff' => max(0.5, min(3.0, (float) ($input['norm_hour_coeff'] ?? $defaults['norm_hour_coeff']))),
            'inn'             => sanitize_text_field($input['inn'] ?? $defaults['inn']),
            'kpp'             => sanitize_text_field($input['kpp'] ?? $defaults['kpp']),
            'ogrn'            => sanitize_text_field($input['ogrn'] ?? $defaults['ogrn']),
            'director'        => sanitize_text_field($input['director'] ?? $defaults['director']),
            'warranty_text'   => sanitize_textarea_field($input['warranty_text'] ?? $defaults['warranty_text']),
            'silver_visits'   => max(1, (int) ($input['silver_visits'] ?? $defaults['silver_visits'])),
            'silver_discount' => max(0, min(30, (int) ($input['silver_discount'] ?? $defaults['silver_discount']))),
            'gold_visits'     => max(2, (int) ($input['gold_visits'] ?? $defaults['gold_visits'])),
            'gold_discount'   => max(0, min(50, (int) ($input['gold_discount'] ?? $defaults['gold_discount']))),
        ];
    }

    public static function register_dashboard_widget() {
        wp_add_dashboard_widget(
            'autoprofi_toolkit_widget',
            'АвтоПрофи Toolkit — Онлайн-заявки и лояльность',
            [__CLASS__, 'render_dashboard_widget']
        );
    }

    public static function render_dashboard_widget() {
        $online_bookings = get_posts([
            'post_type'      => 'ap_appointment',
            'post_status'    => 'publish',
            'posts_per_page' => -1,
            'meta_key'       => '_ap_source',
            'meta_value'     => 'online_calculator',
        ]);

        $clients = get_posts([
            'post_type'      => 'ap_client',
            'post_status'    => 'publish',
            'posts_per_page' => -1,
        ]);

        $tiers = ['Золотой' => 0, 'Серебряный' => 0, 'Базовый' => 0];
        foreach ($clients as $client) {
            $visits = (int) (get_post_meta($client->ID, '_ap_visits_count', true) ?: 1);
            $loyalty = AutoProfi_Toolkit_Client_Tracker::calculate_loyalty($visits);
            $tiers[$loyalty['tier']] = ($tiers[$loyalty['tier']] ?? 0) + 1;
        }
        ?>
        <p><strong>Заявок из онлайн-калькулятора:</strong> <?php echo esc_html((string) count($online_bookings)); ?></p>
        <p><strong>Программа лояльности клиентов:</strong></p>
        <ul style="margin: 6px 0 12px 18px; list-style: disc;">
            <li>Золотой уровень: <?php echo esc_html((string) $tiers['Золотой']); ?></li>
            <li>Серебряный уровень: <?php echo esc_html((string) $tiers['Серебряный']); ?></li>
            <li>Базовый уровень: <?php echo esc_html((string) $tiers['Базовый']); ?></li>
        </ul>
        <p style="display:flex;gap:8px;flex-wrap:wrap;">
            <a href="<?php echo esc_url(home_url('/calculator/')); ?>" class="button button-primary">Калькулятор ТО</a>
            <a href="<?php echo esc_url(home_url('/tracker/')); ?>" class="button">Трекер заказа</a>
            <a href="<?php echo esc_url(admin_url('admin.php?page=autoprofi-toolkit-settings')); ?>" class="button">Настройки Toolkit</a>
        </p>
        <?php
    }

    public static function render_settings_page() {
        $opts = autoprofi_toolkit_get_options();
        ?>
        <div class="wrap">
            <h1>АвтоПрофи Toolkit — Настройки модулей</h1>
            <p>Управление параметрами калькулятора ТО, реквизитами для печати заказ-нарядов и уровнями лояльности клиентов.</p>

            <div class="notice notice-info inline" style="margin:12px 0;padding:10px 14px;">
                <strong>Доступные шорткоды плагина:</strong>
                <code>[autoprofi_calculator]</code> — калькулятор стоимости ТО и онлайн-запись ·
                <code>[autoprofi_order_status]</code> — трекер статуса ремонта по номеру заказа или госномеру
            </div>

            <form method="post" action="options.php">
                <?php settings_fields('autoprofi_toolkit_group'); ?>

                <h2>1. Калькулятор ТО и онлайн-запись</h2>
                <table class="form-table">
                    <tr>
                        <th><label for="ap_online_discount">Скидка за онлайн-запись (%)</label></th>
                        <td><input id="ap_online_discount" name="autoprofi_toolkit_options[online_discount]" type="number" step="1" min="0" max="50" value="<?php echo esc_attr((string) $opts['online_discount']); ?>" class="small-text"> %</td>
                    </tr>
                    <tr>
                        <th><label for="ap_norm_coeff">Коэффициент стоимости работ</label></th>
                        <td><input id="ap_norm_coeff" name="autoprofi_toolkit_options[norm_hour_coeff]" type="number" step="0.05" min="0.5" max="3.0" value="<?php echo esc_attr((string) $opts['norm_hour_coeff']); ?>" class="small-text"> (1.0 = базовый тариф)</td>
                    </tr>
                </table>

                <h2>2. Реквизиты для печати Заказ-наряда и Акта</h2>
                <table class="form-table">
                    <tr>
                        <th><label for="ap_inn">ИНН</label></th>
                        <td><input id="ap_inn" name="autoprofi_toolkit_options[inn]" type="text" value="<?php echo esc_attr($opts['inn']); ?>" class="regular-text"></td>
                    </tr>
                    <tr>
                        <th><label for="ap_kpp">КПП</label></th>
                        <td><input id="ap_kpp" name="autoprofi_toolkit_options[kpp]" type="text" value="<?php echo esc_attr($opts['kpp']); ?>" class="regular-text"></td>
                    </tr>
                    <tr>
                        <th><label for="ap_ogrn">ОГРН</label></th>
                        <td><input id="ap_ogrn" name="autoprofi_toolkit_options[ogrn]" type="text" value="<?php echo esc_attr($opts['ogrn']); ?>" class="regular-text"></td>
                    </tr>
                    <tr>
                        <th><label for="ap_director">Руководитель / Приёмщик</label></th>
                        <td><input id="ap_director" name="autoprofi_toolkit_options[director]" type="text" value="<?php echo esc_attr($opts['director']); ?>" class="regular-text"></td>
                    </tr>
                    <tr>
                        <th><label for="ap_warranty">Условия гарантии</label></th>
                        <td><textarea id="ap_warranty" name="autoprofi_toolkit_options[warranty_text]" rows="3" class="large-text"><?php echo esc_textarea($opts['warranty_text']); ?></textarea></td>
                    </tr>
                </table>

                <h2>3. Программа лояльности клиентов</h2>
                <table class="form-table">
                    <tr>
                        <th><label for="ap_silver_visits">Серебряный уровень (от визитов / скидка %)</label></th>
                        <td>
                            от <input id="ap_silver_visits" name="autoprofi_toolkit_options[silver_visits]" type="number" min="1" value="<?php echo esc_attr((string) $opts['silver_visits']); ?>" class="small-text"> визитов ·
                            скидка <input name="autoprofi_toolkit_options[silver_discount]" type="number" min="0" max="30" value="<?php echo esc_attr((string) $opts['silver_discount']); ?>" class="small-text"> %
                        </td>
                    </tr>
                    <tr>
                        <th><label for="ap_gold_visits">Золотой уровень (от визитов / скидка %)</label></th>
                        <td>
                            от <input id="ap_gold_visits" name="autoprofi_toolkit_options[gold_visits]" type="number" min="2" value="<?php echo esc_attr((string) $opts['gold_visits']); ?>" class="small-text"> визитов ·
                            скидка <input name="autoprofi_toolkit_options[gold_discount]" type="number" min="0" max="50" value="<?php echo esc_attr((string) $opts['gold_discount']); ?>" class="small-text"> %
                        </td>
                    </tr>
                </table>

                <?php submit_button('Сохранить настройки Toolkit'); ?>
            </form>
        </div>
        <?php
    }
}
