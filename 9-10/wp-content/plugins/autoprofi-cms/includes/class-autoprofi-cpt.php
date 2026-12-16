<?php

if (!defined('ABSPATH')) {
    exit;
}

class AutoProfi_CPT {

    public static function init() {
        add_action('init', [__CLASS__, 'register_post_types']);
        add_action('add_meta_boxes', [__CLASS__, 'register_meta_boxes']);
        add_action('save_post', [__CLASS__, 'save_meta_boxes'], 10, 2);

        $types = [
            'ap_appointment',
            'ap_order',
            'ap_client',
            'ap_vehicle',
            'ap_service',
            'ap_part',
            'ap_payment',
        ];
        foreach ($types as $type) {
            add_filter("manage_{$type}_posts_columns", [__CLASS__, 'custom_columns']);
            add_action("manage_{$type}_posts_custom_column", [__CLASS__, 'render_custom_column'], 10, 2);
        }
    }

    public static function get_definitions() {
        return [
            'ap_appointment' => [
                'label' => 'Записи клиентов',
                'singular' => 'Запись',
                'fields' => [
                    '_ap_time'        => ['label' => 'Время', 'type' => 'text', 'default' => '10:00'],
                    '_ap_client'      => ['label' => 'Клиент', 'type' => 'text', 'default' => ''],
                    '_ap_car'         => ['label' => 'Автомобиль', 'type' => 'text', 'default' => ''],
                    '_ap_service'     => ['label' => 'Услуга', 'type' => 'text', 'default' => ''],
                    '_ap_master'      => ['label' => 'Мастер', 'type' => 'text', 'default' => 'М. Соколов'],
                    '_ap_status'      => ['label' => 'Статус', 'type' => 'select', 'options' => ['В работе', 'Ожидает', 'Запланирован', 'Завершён'], 'default' => 'В работе'],
                    '_ap_status_type' => ['label' => 'Цвет статуса', 'type' => 'select', 'options' => ['blue', 'orange', 'gray', 'green', 'red'], 'default' => 'blue'],
                ],
            ],
            'ap_order' => [
                'label' => 'Заказы-наряды',
                'singular' => 'Заказ-наряд',
                'fields' => [
                    '_ap_order_number'   => ['label' => 'Номер заказа', 'type' => 'text', 'default' => ''],
                    '_ap_client'         => ['label' => 'Клиент', 'type' => 'text', 'default' => ''],
                    '_ap_car'            => ['label' => 'Автомобиль', 'type' => 'text', 'default' => ''],
                    '_ap_service'        => ['label' => 'Работы / Услуга', 'type' => 'text', 'default' => ''],
                    '_ap_amount'         => ['label' => 'Сумма (₽)', 'type' => 'number', 'default' => '0'],
                    '_ap_services_cost'  => ['label' => 'Стоимость работ (₽)', 'type' => 'number', 'default' => '0'],
                    '_ap_parts_cost'     => ['label' => 'Стоимость запчастей (₽)', 'type' => 'number', 'default' => '0'],
                    '_ap_status'         => ['label' => 'Статус', 'type' => 'select', 'options' => ['Новый', 'В работе', 'Согласование', 'Ожидает запчасть', 'Готов', 'Архив'], 'default' => 'В работе'],
                    '_ap_status_type'    => ['label' => 'Цвет статуса', 'type' => 'select', 'options' => ['blue', 'orange', 'green', 'gray', 'red'], 'default' => 'blue'],
                    '_ap_payment_status' => ['label' => 'Статус оплаты', 'type' => 'select', 'options' => ['Ожидает', 'При выдаче', 'Оплачено'], 'default' => 'Ожидает'],
                    '_ap_notes'          => ['label' => 'Примечания', 'type' => 'textarea', 'default' => ''],
                ],
            ],
            'ap_client' => [
                'label' => 'Клиенты',
                'singular' => 'Клиент',
                'fields' => [
                    '_ap_initials'     => ['label' => 'Инициалы', 'type' => 'text', 'default' => ''],
                    '_ap_subtitle'     => ['label' => 'Описание', 'type' => 'text', 'default' => 'Новый клиент'],
                    '_ap_phone'        => ['label' => 'Телефон', 'type' => 'text', 'default' => ''],
                    '_ap_car'          => ['label' => 'Автомобиль', 'type' => 'text', 'default' => ''],
                    '_ap_visits_count' => ['label' => 'Количество визитов', 'type' => 'number', 'default' => '1'],
                    '_ap_last_visit'   => ['label' => 'Последний визит', 'type' => 'text', 'default' => 'Сегодня'],
                ],
            ],
            'ap_vehicle' => [
                'label' => 'Автомобили',
                'singular' => 'Автомобиль',
                'fields' => [
                    '_ap_model'         => ['label' => 'Марка и модель', 'type' => 'text', 'default' => ''],
                    '_ap_details'       => ['label' => 'Характеристики (год · двигатель · пробег)', 'type' => 'text', 'default' => ''],
                    '_ap_plate'         => ['label' => 'Госномер', 'type' => 'text', 'default' => ''],
                    '_ap_owner'         => ['label' => 'Владелец', 'type' => 'text', 'default' => ''],
                    '_ap_last_visit'    => ['label' => 'Последний визит', 'type' => 'text', 'default' => 'Сегодня'],
                    '_ap_repairs_count' => ['label' => 'Количество ремонтов', 'type' => 'number', 'default' => '1'],
                    '_ap_status'        => ['label' => 'Статус', 'type' => 'select', 'options' => ['В сервисе', 'Ожидает', 'Готов'], 'default' => 'В сервисе'],
                    '_ap_status_type'   => ['label' => 'Цвет статуса', 'type' => 'select', 'options' => ['blue', 'orange', 'green', 'gray', 'red'], 'default' => 'blue'],
                ],
            ],
            'ap_service' => [
                'label' => 'Работы / Услуги',
                'singular' => 'Услуга',
                'fields' => [
                    '_ap_category'    => ['label' => 'Категория', 'type' => 'text', 'default' => 'ТО'],
                    '_ap_norm_hours'  => ['label' => 'Нормо-часы', 'type' => 'number_float', 'default' => '1.0'],
                    '_ap_price'       => ['label' => 'Цена (₽)', 'type' => 'number', 'default' => '2500'],
                    '_ap_status'      => ['label' => 'Статус', 'type' => 'select', 'options' => ['Активна', 'Архив'], 'default' => 'Активна'],
                    '_ap_status_type' => ['label' => 'Цвет статуса', 'type' => 'select', 'options' => ['green', 'gray', 'blue', 'orange', 'red'], 'default' => 'green'],
                ],
            ],
            'ap_part' => [
                'label' => 'Запчасти',
                'singular' => 'Запчасть',
                'fields' => [
                    '_ap_article'     => ['label' => 'Артикул', 'type' => 'text', 'default' => ''],
                    '_ap_brand'       => ['label' => 'Бренд', 'type' => 'text', 'default' => ''],
                    '_ap_quantity'    => ['label' => 'Остаток', 'type' => 'number', 'default' => '0'],
                    '_ap_unit'        => ['label' => 'Ед. измерения', 'type' => 'text', 'default' => 'шт.'],
                    '_ap_price'       => ['label' => 'Цена (₽)', 'type' => 'number', 'default' => '0'],
                    '_ap_status'      => ['label' => 'Статус', 'type' => 'select', 'options' => ['В наличии', 'Заканчивается', 'Нет в наличии'], 'default' => 'В наличии'],
                    '_ap_status_type' => ['label' => 'Цвет статуса', 'type' => 'select', 'options' => ['green', 'orange', 'red', 'gray', 'blue'], 'default' => 'green'],
                ],
            ],
            'ap_payment' => [
                'label' => 'Оплаты',
                'singular' => 'Оплата',
                'fields' => [
                    '_ap_order_number'  => ['label' => 'Номер заказа', 'type' => 'text', 'default' => ''],
                    '_ap_client'        => ['label' => 'Клиент', 'type' => 'text', 'default' => ''],
                    '_ap_services_cost' => ['label' => 'Стоимость работ (₽)', 'type' => 'number', 'default' => '0'],
                    '_ap_parts_cost'    => ['label' => 'Стоимость запчастей (₽)', 'type' => 'number', 'default' => '0'],
                    '_ap_total'         => ['label' => 'Итого (₽)', 'type' => 'number', 'default' => '0'],
                    '_ap_status'        => ['label' => 'Статус', 'type' => 'select', 'options' => ['Оплачено', 'При выдаче', 'Ожидает'], 'default' => 'Оплачено'],
                    '_ap_status_type'   => ['label' => 'Цвет статуса', 'type' => 'select', 'options' => ['green', 'blue', 'orange', 'gray', 'red'], 'default' => 'green'],
                ],
            ],
        ];
    }

    public static function register_post_types() {
        foreach (self::get_definitions() as $post_type => $def) {
            register_post_type($post_type, [
                'labels' => [
                    'name'          => $def['label'],
                    'singular_name' => $def['singular'],
                    'add_new'       => 'Добавить',
                    'add_new_item'  => 'Добавить: ' . $def['singular'],
                    'edit_item'     => 'Редактировать: ' . $def['singular'],
                    'new_item'      => $def['singular'],
                    'view_item'     => 'Просмотреть',
                    'search_items'  => 'Поиск',
                ],
                'public'              => false,
                'show_ui'             => true,
                'show_in_menu'        => 'autoprofi-dashboard',
                'show_in_rest'        => true,
                'supports'            => ['title'],
                'capability_type'     => 'post',
                'map_meta_cap'        => true,
            ]);
        }
    }

    public static function register_meta_boxes() {
        foreach (self::get_definitions() as $post_type => $def) {
            add_meta_box(
                $post_type . '_meta',
                'Данные: ' . $def['singular'],
                [__CLASS__, 'render_meta_box'],
                $post_type,
                'normal',
                'high'
            );
        }
    }

    public static function render_meta_box($post) {
        $defs = self::get_definitions();
        if (!isset($defs[$post->post_type])) {
            return;
        }
        wp_nonce_field('autoprofi_meta_save', 'autoprofi_meta_nonce');
        echo '<table class="form-table"><tbody>';
        foreach ($defs[$post->post_type]['fields'] as $key => $field) {
            $value = get_post_meta($post->ID, $key, true);
            if ($value === '' && isset($field['default'])) {
                $value = $field['default'];
            }
            echo '<tr>';
            echo '<th><label for="' . esc_attr($key) . '">' . esc_html($field['label']) . '</label></th>';
            echo '<td>';
            if ($field['type'] === 'select') {
                echo '<select id="' . esc_attr($key) . '" name="' . esc_attr($key) . '" class="regular-text">';
                foreach ($field['options'] as $opt) {
                    echo '<option value="' . esc_attr($opt) . '" ' . selected($value, $opt, false) . '>' . esc_html($opt) . '</option>';
                }
                echo '</select>';
            } elseif ($field['type'] === 'textarea') {
                echo '<textarea id="' . esc_attr($key) . '" name="' . esc_attr($key) . '" rows="3" class="large-text">' . esc_textarea($value) . '</textarea>';
            } elseif ($field['type'] === 'number_float') {
                echo '<input type="number" step="0.1" id="' . esc_attr($key) . '" name="' . esc_attr($key) . '" value="' . esc_attr($value) . '" class="regular-text" />';
            } elseif ($field['type'] === 'number') {
                echo '<input type="number" step="1" id="' . esc_attr($key) . '" name="' . esc_attr($key) . '" value="' . esc_attr($value) . '" class="regular-text" />';
            } else {
                echo '<input type="text" id="' . esc_attr($key) . '" name="' . esc_attr($key) . '" value="' . esc_attr($value) . '" class="regular-text" />';
            }
            echo '</td></tr>';
        }
        echo '</tbody></table>';
    }

    public static function save_meta_boxes($post_id, $post) {
        if (!isset($_POST['autoprofi_meta_nonce']) || !wp_verify_nonce($_POST['autoprofi_meta_nonce'], 'autoprofi_meta_save')) {
            return;
        }
        if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
            return;
        }
        if (!current_user_can('edit_post', $post_id)) {
            return;
        }
        $defs = self::get_definitions();
        if (!isset($defs[$post->post_type])) {
            return;
        }

        foreach ($defs[$post->post_type]['fields'] as $key => $field) {
            if (isset($_POST[$key])) {
                $val = $field['type'] === 'textarea'
                    ? sanitize_textarea_field(wp_unslash($_POST[$key]))
                    : sanitize_text_field(wp_unslash($_POST[$key]));
                update_post_meta($post_id, $key, $val);
            }
        }

        if ($post->post_type === 'ap_part' && isset($_POST['_ap_quantity'])) {
            $computed = self::compute_part_status((int) $_POST['_ap_quantity']);
            update_post_meta($post_id, '_ap_status', $computed['status']);
            update_post_meta($post_id, '_ap_status_type', $computed['statusType']);
        }
    }

    public static function custom_columns($columns) {
        $screen = get_current_screen();
        $type = $screen ? $screen->post_type : '';
        switch ($type) {
            case 'ap_appointment':
                return ['cb' => $columns['cb'], 'title' => 'Запись', 'ap_time' => 'Время', 'ap_client' => 'Клиент', 'ap_car' => 'Автомобиль', 'ap_master' => 'Мастер', 'ap_status' => 'Статус'];
            case 'ap_order':
                return ['cb' => $columns['cb'], 'title' => 'Заказ', 'ap_client' => 'Клиент', 'ap_car' => 'Автомобиль', 'ap_amount' => 'Сумма', 'ap_status' => 'Статус'];
            case 'ap_client':
                return ['cb' => $columns['cb'], 'title' => 'ФИО', 'ap_phone' => 'Телефон', 'ap_car' => 'Автомобиль', 'ap_visits' => 'Визиты'];
            case 'ap_vehicle':
                return ['cb' => $columns['cb'], 'title' => 'Модель', 'ap_plate' => 'Госномер', 'ap_owner' => 'Владелец', 'ap_status' => 'Статус'];
            case 'ap_service':
                return ['cb' => $columns['cb'], 'title' => 'Услуга', 'ap_cat' => 'Категория', 'ap_hours' => 'Нормо-часы', 'ap_price' => 'Цена', 'ap_status' => 'Статус'];
            case 'ap_part':
                return ['cb' => $columns['cb'], 'title' => 'Наименование', 'ap_article' => 'Артикул', 'ap_brand' => 'Бренд', 'ap_qty' => 'Остаток', 'ap_price' => 'Цена', 'ap_status' => 'Статус'];
            case 'ap_payment':
                return ['cb' => $columns['cb'], 'title' => 'Платёж', 'ap_client' => 'Клиент', 'ap_total' => 'Итого', 'ap_status' => 'Статус'];
        }
        return $columns;
    }

    public static function render_custom_column($column, $post_id) {
        $map = [
            'ap_time'    => '_ap_time',
            'ap_client'  => '_ap_client',
            'ap_car'     => '_ap_car',
            'ap_master'  => '_ap_master',
            'ap_status'  => '_ap_status',
            'ap_phone'   => '_ap_phone',
            'ap_visits'  => '_ap_visits_count',
            'ap_plate'   => '_ap_plate',
            'ap_owner'   => '_ap_owner',
            'ap_cat'     => '_ap_category',
            'ap_hours'   => '_ap_norm_hours',
            'ap_article' => '_ap_article',
            'ap_brand'   => '_ap_brand',
            'ap_qty'     => '_ap_quantity',
        ];
        if (isset($map[$column])) {
            echo esc_html((string) get_post_meta($post_id, $map[$column], true));
            return;
        }
        if ($column === 'ap_amount' || $column === 'ap_price' || $column === 'ap_total') {
            $key = $column === 'ap_amount' ? '_ap_amount' : ($column === 'ap_price' ? '_ap_price' : '_ap_total');
            $num = (int) get_post_meta($post_id, $key, true);
            echo esc_html(number_format($num, 0, ',', ' ') . ' ₽');
        }
    }

    public static function resolve_status_type($status, $map, $fallback = 'blue') {
        return isset($map[$status]) ? $map[$status] : $fallback;
    }

    public static function compute_part_status($quantity) {
        $qty = (int) $quantity;
        if ($qty <= 0) {
            return ['status' => 'Нет в наличии', 'statusType' => 'red'];
        }
        if ($qty <= 5) {
            return ['status' => 'Заканчивается', 'statusType' => 'orange'];
        }
        return ['status' => 'В наличии', 'statusType' => 'green'];
    }

    public static function generate_initials($name) {
        $parts = preg_split('/\s+/u', trim((string) $name), -1, PREG_SPLIT_NO_EMPTY);
        if (empty($parts)) {
            return 'КЛ';
        }
        $initials = '';
        foreach (array_slice($parts, 0, 2) as $part) {
            $initials .= mb_strtoupper(mb_substr($part, 0, 1, 'UTF-8'), 'UTF-8');
        }
        return $initials ?: 'КЛ';
    }
}
