<?php

if (!defined('ABSPATH')) {
    exit;
}

class AutoProfi_REST {

    const NAMESPACE = 'autoprofi/v1';

    public static function init() {
        add_action('rest_api_init', [__CLASS__, 'register_routes']);
    }

    public static function can_write($request) {
        if (current_user_can('edit_posts')) {
            return true;
        }
        $nonce = $request->get_header('X-AutoProfi-Nonce');
        if ($nonce && wp_verify_nonce($nonce, 'autoprofi_action')) {
            return true;
        }
        return new WP_Error('rest_forbidden', 'Недостаточно прав или неверный токен безопасности.', ['status' => 403]);
    }

    public static function register_routes() {
        register_rest_route(self::NAMESPACE, '/health', [
            'methods'             => 'GET',
            'callback'            => [__CLASS__, 'get_health'],
            'permission_callback' => '__return_true',
        ]);

        register_rest_route(self::NAMESPACE, '/dashboard/stats', [
            'methods'             => 'GET',
            'callback'            => [__CLASS__, 'get_dashboard_stats'],
            'permission_callback' => '__return_true',
        ]);

        register_rest_route(self::NAMESPACE, '/dashboard/reports', [
            'methods'             => 'GET',
            'callback'            => [__CLASS__, 'get_reports'],
            'permission_callback' => '__return_true',
        ]);

        $collections = [
            'appointments' => ['get_appointments', 'create_appointment', 'get_appointment', 'update_appointment', 'delete_appointment'],
            'orders'       => ['get_orders', 'create_order', 'get_order', 'update_order', 'delete_order'],
            'clients'      => ['get_clients', 'create_client', 'get_client', 'update_client', 'delete_client'],
            'vehicles'     => ['get_vehicles', 'create_vehicle', 'get_vehicle', 'update_vehicle', 'delete_vehicle'],
            'services'     => ['get_services', 'create_service', 'get_service', 'update_service', 'delete_service'],
            'parts'        => ['get_parts', 'create_part', 'get_part', 'update_part', 'delete_part'],
            'payments'     => ['get_payments', 'create_payment', 'get_payment', 'update_payment', 'delete_payment'],
        ];

        foreach ($collections as $slug => [$list_cb, $create_cb, $get_cb, $update_cb, $delete_cb]) {
            register_rest_route(self::NAMESPACE, "/{$slug}", [
                [
                    'methods'             => 'GET',
                    'callback'            => [__CLASS__, $list_cb],
                    'permission_callback' => '__return_true',
                ],
                [
                    'methods'             => 'POST',
                    'callback'            => [__CLASS__, $create_cb],
                    'permission_callback' => [__CLASS__, 'can_write'],
                ],
            ]);
            register_rest_route(self::NAMESPACE, "/{$slug}/(?P<id>\d+)", [
                [
                    'methods'             => 'GET',
                    'callback'            => [__CLASS__, $get_cb],
                    'permission_callback' => '__return_true',
                ],
                [
                    'methods'             => ['PUT', 'PATCH'],
                    'callback'            => [__CLASS__, $update_cb],
                    'permission_callback' => [__CLASS__, 'can_write'],
                ],
                [
                    'methods'             => 'DELETE',
                    'callback'            => [__CLASS__, $delete_cb],
                    'permission_callback' => [__CLASS__, 'can_write'],
                ],
            ]);
        }

        register_rest_route(self::NAMESPACE, '/settings', [
            [
                'methods'             => 'GET',
                'callback'            => [__CLASS__, 'get_settings'],
                'permission_callback' => '__return_true',
            ],
            [
                'methods'             => ['PUT', 'POST'],
                'callback'            => [__CLASS__, 'update_settings'],
                'permission_callback' => [__CLASS__, 'can_write'],
            ],
        ]);
    }

    public static function get_health() {
        return rest_ensure_response([
            'status' => 'ok',
            'cms'    => 'WordPress',
            'plugin' => 'autoprofi-cms',
            'time'   => current_time('mysql'),
        ]);
    }

    // ---- Serialization Helpers ----

    public static function format_appointment($post) {
        return [
            '_id'        => (string) $post->ID,
            'time'       => (string) get_post_meta($post->ID, '_ap_time', true),
            'client'     => (string) get_post_meta($post->ID, '_ap_client', true),
            'car'        => (string) get_post_meta($post->ID, '_ap_car', true),
            'service'    => (string) get_post_meta($post->ID, '_ap_service', true),
            'master'     => (string) get_post_meta($post->ID, '_ap_master', true),
            'status'     => (string) get_post_meta($post->ID, '_ap_status', true) ?: 'В работе',
            'statusType' => (string) get_post_meta($post->ID, '_ap_status_type', true) ?: 'blue',
        ];
    }

    public static function format_order($post) {
        $data = [
            '_id'           => (string) $post->ID,
            'orderNumber'   => (string) get_post_meta($post->ID, '_ap_order_number', true),
            'client'        => (string) get_post_meta($post->ID, '_ap_client', true),
            'car'           => (string) get_post_meta($post->ID, '_ap_car', true),
            'service'       => (string) get_post_meta($post->ID, '_ap_service', true),
            'amount'        => (int) get_post_meta($post->ID, '_ap_amount', true),
            'status'        => (string) get_post_meta($post->ID, '_ap_status', true) ?: 'В работе',
            'statusType'    => (string) get_post_meta($post->ID, '_ap_status_type', true) ?: 'blue',
            'servicesCost'  => (int) get_post_meta($post->ID, '_ap_services_cost', true),
            'partsCost'     => (int) get_post_meta($post->ID, '_ap_parts_cost', true),
            'paymentStatus' => (string) get_post_meta($post->ID, '_ap_payment_status', true) ?: 'Ожидает',
            'notes'         => (string) get_post_meta($post->ID, '_ap_notes', true),
        ];
        return apply_filters('autoprofi_format_order', $data, $post);
    }

    public static function format_client($post) {
        $data = [
            '_id'         => (string) $post->ID,
            'initials'    => (string) get_post_meta($post->ID, '_ap_initials', true) ?: 'КЛ',
            'name'        => $post->post_title,
            'subtitle'    => (string) get_post_meta($post->ID, '_ap_subtitle', true) ?: 'Клиент',
            'phone'       => (string) get_post_meta($post->ID, '_ap_phone', true),
            'car'         => (string) get_post_meta($post->ID, '_ap_car', true),
            'visitsCount' => (int) (get_post_meta($post->ID, '_ap_visits_count', true) ?: 1),
            'lastVisit'   => (string) get_post_meta($post->ID, '_ap_last_visit', true) ?: 'Сегодня',
        ];
        return apply_filters('autoprofi_format_client', $data, $post);
    }

    public static function format_vehicle($post) {
        return [
            '_id'          => (string) $post->ID,
            'model'        => (string) get_post_meta($post->ID, '_ap_model', true) ?: $post->post_title,
            'details'      => (string) get_post_meta($post->ID, '_ap_details', true),
            'plate'        => (string) get_post_meta($post->ID, '_ap_plate', true),
            'owner'        => (string) get_post_meta($post->ID, '_ap_owner', true),
            'lastVisit'    => (string) get_post_meta($post->ID, '_ap_last_visit', true) ?: 'Сегодня',
            'repairsCount' => (int) (get_post_meta($post->ID, '_ap_repairs_count', true) ?: 1),
            'status'       => (string) get_post_meta($post->ID, '_ap_status', true) ?: 'В сервисе',
            'statusType'   => (string) get_post_meta($post->ID, '_ap_status_type', true) ?: 'blue',
        ];
    }

    public static function format_service($post) {
        return [
            '_id'        => (string) $post->ID,
            'name'       => $post->post_title,
            'category'   => (string) get_post_meta($post->ID, '_ap_category', true),
            'normHours'  => (float) get_post_meta($post->ID, '_ap_norm_hours', true),
            'price'      => (int) get_post_meta($post->ID, '_ap_price', true),
            'status'     => (string) get_post_meta($post->ID, '_ap_status', true) ?: 'Активна',
            'statusType' => (string) get_post_meta($post->ID, '_ap_status_type', true) ?: 'green',
        ];
    }

    public static function format_part($post) {
        return [
            '_id'        => (string) $post->ID,
            'article'    => (string) get_post_meta($post->ID, '_ap_article', true),
            'name'       => $post->post_title,
            'brand'      => (string) get_post_meta($post->ID, '_ap_brand', true),
            'quantity'   => (int) get_post_meta($post->ID, '_ap_quantity', true),
            'unit'       => (string) get_post_meta($post->ID, '_ap_unit', true) ?: 'шт.',
            'price'      => (int) get_post_meta($post->ID, '_ap_price', true),
            'status'     => (string) get_post_meta($post->ID, '_ap_status', true) ?: 'В наличии',
            'statusType' => (string) get_post_meta($post->ID, '_ap_status_type', true) ?: 'green',
        ];
    }

    public static function format_payment($post) {
        return [
            '_id'          => (string) $post->ID,
            'orderNumber'  => (string) get_post_meta($post->ID, '_ap_order_number', true),
            'client'       => (string) get_post_meta($post->ID, '_ap_client', true),
            'servicesCost' => (int) get_post_meta($post->ID, '_ap_services_cost', true),
            'partsCost'    => (int) get_post_meta($post->ID, '_ap_parts_cost', true),
            'total'        => (int) get_post_meta($post->ID, '_ap_total', true),
            'status'       => (string) get_post_meta($post->ID, '_ap_status', true) ?: 'Оплачено',
            'statusType'   => (string) get_post_meta($post->ID, '_ap_status_type', true) ?: 'green',
        ];
    }

    private static function get_all_posts($post_type) {
        return get_posts([
            'post_type'      => $post_type,
            'post_status'    => 'publish',
            'posts_per_page' => -1,
            'orderby'        => 'date',
            'order'          => 'DESC',
        ]);
    }

    private static function matches_search($record, $fields, $search) {
        $q = mb_strtolower(trim((string) $search), 'UTF-8');
        if ($q === '') {
            return true;
        }
        foreach ($fields as $field) {
            if (isset($record[$field]) && mb_stripos((string) $record[$field], $q, 0, 'UTF-8') !== false) {
                return true;
            }
        }
        return false;
    }

    private static function format_rub($value) {
        return number_format((int) $value, 0, ',', ' ') . ' ₽';
    }

    private static function delete_post_by_id($id, $post_type, $not_found_msg) {
        $post = get_post((int) $id);
        if (!$post || $post->post_type !== $post_type) {
            return new WP_Error('not_found', $not_found_msg, ['status' => 404]);
        }
        wp_delete_post($post->ID, true);
        return rest_ensure_response(['message' => 'Запись успешно удалена']);
    }

    // ---- Dashboard & Reports ----

    public static function get_dashboard_stats() {
        $appointments = array_map([__CLASS__, 'format_appointment'], self::get_all_posts('ap_appointment'));
        usort($appointments, fn($a, $b) => strcmp($a['time'], $b['time']));

        $orders = array_map([__CLASS__, 'format_order'], self::get_all_posts('ap_order'));
        $vehicles = array_map([__CLASS__, 'format_vehicle'], self::get_all_posts('ap_vehicle'));
        $parts = array_map([__CLASS__, 'format_part'], self::get_all_posts('ap_part'));

        $open_orders = 0;
        $new_orders = 0;
        $ready_orders = 0;
        $ready_sum = 0;
        $pending_orders = [];

        foreach ($orders as $order) {
            if ($order['status'] !== 'Архив') {
                $open_orders++;
            }
            if (in_array($order['status'], ['Новый', 'Согласование'], true)) {
                $new_orders++;
            }
            if ($order['status'] === 'Готов') {
                $ready_orders++;
                $ready_sum += $order['amount'];
            }
            if (in_array($order['status'], ['Согласование', 'Ожидает запчасть'], true)) {
                $pending_orders[] = $order;
            }
        }

        $in_work_vehicles = count(array_filter($vehicles, fn($v) => $v['status'] === 'В сервисе'));
        $in_work_appointments = count(array_filter($appointments, fn($a) => $a['status'] === 'В работе'));
        $masters = array_unique(array_filter(array_map(fn($a) => $a['master'], $appointments)));
        $masters_count = max(1, count($masters));

        $low_parts = array_values(array_filter($parts, fn($p) => $p['quantity'] <= 5));
        usort($low_parts, fn($a, $b) => $a['quantity'] <=> $b['quantity']);

        $attention = [];
        foreach (array_slice($pending_orders, 0, 2) as $order) {
            $attention[] = [
                'id'       => 'order-' . $order['_id'],
                'type'     => $order['status'] === 'Ожидает запчасть' ? 'red' : 'orange',
                'icon'     => $order['status'] === 'Ожидает запчасть' ? 'parts' : 'clock',
                'title'    => $order['status'] === 'Ожидает запчасть' ? 'Ожидает запчасть' : 'Ожидает согласования',
                'subtitle' => "Заказ {$order['orderNumber']} · {$order['car']}",
                'time'     => self::format_rub($order['amount']),
            ];
        }
        foreach (array_slice($low_parts, 0, 2) as $part) {
            $attention[] = [
                'id'       => 'part-' . $part['_id'],
                'type'     => $part['quantity'] <= 0 ? 'red' : 'orange',
                'icon'     => 'bell',
                'title'    => $part['quantity'] <= 0 ? 'Нет в наличии' : 'Заканчивается запчасть',
                'subtitle' => "{$part['name']} ({$part['quantity']} {$part['unit']})",
                'time'     => 'требуется заказ',
            ];
        }

        return rest_ensure_response([
            'user' => 'Александр',
            'stats' => [
                ['label' => 'Записи на сегодня', 'value' => (string) count($appointments), 'note' => "{$in_work_appointments} в работе", 'icon' => 'calendar'],
                ['label' => 'Открытые заказы', 'value' => (string) $open_orders, 'note' => "{$new_orders} новых", 'icon' => 'orders'],
                ['label' => 'Автомобили в работе', 'value' => (string) $in_work_vehicles, 'note' => "{$masters_count} мастера", 'icon' => 'work'],
                ['label' => 'Готовы к выдаче', 'value' => (string) $ready_orders, 'note' => 'На ' . self::format_rub($ready_sum), 'icon' => 'check'],
            ],
            'appointments'   => array_slice($appointments, 0, 10),
            'attentionItems' => array_slice($attention, 0, 4),
        ]);
    }

    public static function get_reports($request) {
        $period = $request->get_param('period') === 'quarter' ? 'quarter' : 'year';
        $all_bars = [42, 58, 49, 71, 65, 88, 78, 92, 83, 105, 96, 118];
        $all_labels = ['Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек', 'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'];

        $orders = array_map([__CLASS__, 'format_order'], self::get_all_posts('ap_order'));
        $payments = array_map([__CLASS__, 'format_payment'], self::get_all_posts('ap_payment'));

        $total_orders = count($orders);
        $active_orders = count(array_filter($orders, fn($o) => $o['status'] !== 'Архив'));
        $sum_amount = array_sum(array_map(fn($o) => $o['amount'], $orders));
        $avg_bill = $total_orders > 0 ? (int) round($sum_amount / $total_orders) : 24680;
        $occupancy = $total_orders > 0 ? min(98, max(45, (int) round(($active_orders / $total_orders) * 100))) : 82;

        $total_revenue = array_sum(array_map(fn($p) => $p['total'], $payments));
        if ($total_revenue <= 0) {
            $total_revenue = 1106050;
        }
        $formatted_revenue = $total_revenue >= 1000000
            ? str_replace('.', ',', number_format($total_revenue / 1000000, 1)) . ' млн ₽'
            : self::format_rub($total_revenue);

        return rest_ensure_response([
            'period' => $period,
            'summary' => [
                'revenueMonth'      => $formatted_revenue,
                'revenueGrowth'     => '↑ 14,8% к маю',
                'averageBill'       => self::format_rub($avg_bill),
                'averageBillGrowth' => '↑ 3,2% к маю',
                'occupancyRate'     => "{$occupancy}%",
                'occupancyTarget'   => 'Цель — 85%',
            ],
            'monthlyRevenueBars' => $period === 'quarter' ? array_slice($all_bars, -3) : $all_bars,
            'monthLabels'        => $period === 'quarter' ? array_slice($all_labels, -3) : $all_labels,
        ]);
    }

    // ---- Appointments ----

    public static function get_appointments($request) {
        $search = $request->get_param('search');
        $items = array_map([__CLASS__, 'format_appointment'], self::get_all_posts('ap_appointment'));
        $items = array_values(array_filter($items, fn($item) => self::matches_search($item, ['client', 'car', 'service', 'master'], $search)));
        usort($items, fn($a, $b) => strcmp($a['time'], $b['time']));
        return rest_ensure_response($items);
    }

    public static function get_appointment($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_appointment') {
            return new WP_Error('not_found', 'Запись не найдена', ['status' => 404]);
        }
        return rest_ensure_response(self::format_appointment($post));
    }

    public static function create_appointment($request) {
        $body = $request->get_json_params() ?: $request->get_params();
        $time = sanitize_text_field($body['time'] ?? '');
        $client = sanitize_text_field($body['client'] ?? '');
        $car = sanitize_text_field($body['car'] ?? '');
        $service = sanitize_text_field($body['service'] ?? '');
        $master = sanitize_text_field($body['master'] ?? 'М. Соколов');
        $status = sanitize_text_field($body['status'] ?? 'В работе');
        $status_map = ['В работе' => 'blue', 'Ожидает' => 'orange', 'Запланирован' => 'gray', 'Завершён' => 'green'];
        $status_type = sanitize_text_field($body['statusType'] ?? AutoProfi_CPT::resolve_status_type($status, $status_map, 'blue'));

        if ($time === '' || $client === '' || $car === '' || $service === '') {
            return new WP_Error('validation_error', 'Заполните время, клиента, автомобиль и услугу.', ['status' => 400]);
        }

        $post_id = wp_insert_post([
            'post_type'   => 'ap_appointment',
            'post_title'  => "{$time} — {$client}",
            'post_status' => 'publish',
        ]);
        update_post_meta($post_id, '_ap_time', $time);
        update_post_meta($post_id, '_ap_client', $client);
        update_post_meta($post_id, '_ap_car', $car);
        update_post_meta($post_id, '_ap_service', $service);
        update_post_meta($post_id, '_ap_master', $master);
        update_post_meta($post_id, '_ap_status', $status);
        update_post_meta($post_id, '_ap_status_type', $status_type);

        return new WP_REST_Response(self::format_appointment(get_post($post_id)), 201);
    }

    public static function update_appointment($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_appointment') {
            return new WP_Error('not_found', 'Запись не найдена', ['status' => 404]);
        }
        $body = $request->get_json_params() ?: $request->get_params();
        $map = ['time' => '_ap_time', 'client' => '_ap_client', 'car' => '_ap_car', 'service' => '_ap_service', 'master' => '_ap_master', 'status' => '_ap_status', 'statusType' => '_ap_status_type'];
        foreach ($map as $field => $meta_key) {
            if (isset($body[$field])) {
                update_post_meta($post->ID, $meta_key, sanitize_text_field($body[$field]));
            }
        }
        return rest_ensure_response(self::format_appointment(get_post($post->ID)));
    }

    public static function delete_appointment($request) {
        return self::delete_post_by_id($request['id'], 'ap_appointment', 'Запись не найдена');
    }

    // ---- Orders ----

    public static function get_orders($request) {
        $status_filter = (string) $request->get_param('status');
        $search = (string) $request->get_param('search');
        $all_orders = array_map([__CLASS__, 'format_order'], self::get_all_posts('ap_order'));

        $all_count = count($all_orders);
        $new_count = 0;
        $in_work_count = 0;
        $waiting_count = 0;
        $ready_count = 0;

        foreach ($all_orders as $o) {
            if (in_array($o['status'], ['Новый', 'Согласование'], true)) {
                $new_count++;
            } elseif ($o['status'] === 'В работе') {
                $in_work_count++;
            } elseif (mb_stripos($o['status'], 'ожидает', 0, 'UTF-8') !== false) {
                $waiting_count++;
            } elseif ($o['status'] === 'Готов') {
                $ready_count++;
            }
        }

        $filtered = array_values(array_filter($all_orders, function ($o) use ($status_filter, $search) {
            if ($status_filter !== '' && $status_filter !== 'Все') {
                if ($status_filter === 'Новые' && !in_array($o['status'], ['Новый', 'Согласование'], true)) {
                    return false;
                } elseif ($status_filter === 'В работе' && $o['status'] !== 'В работе') {
                    return false;
                } elseif ($status_filter === 'Ожидают' && mb_stripos($o['status'], 'ожидает', 0, 'UTF-8') === false) {
                    return false;
                } elseif ($status_filter === 'Готовы' && $o['status'] !== 'Готов') {
                    return false;
                } elseif (!in_array($status_filter, ['Новые', 'В работе', 'Ожидают', 'Готовы'], true) && $o['status'] !== $status_filter) {
                    return false;
                }
            }
            return self::matches_search($o, ['orderNumber', 'client', 'car', 'service'], $search);
        }));

        return rest_ensure_response([
            'orders' => $filtered,
            'tabs'   => [
                ['label' => 'Все', 'count' => $all_count],
                ['label' => 'Новые', 'count' => $new_count],
                ['label' => 'В работе', 'count' => $in_work_count],
                ['label' => 'Ожидают', 'count' => $waiting_count],
                ['label' => 'Готовы', 'count' => $ready_count],
            ],
        ]);
    }

    public static function get_order($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_order') {
            return new WP_Error('not_found', 'Заказ не найден', ['status' => 404]);
        }
        return rest_ensure_response(self::format_order($post));
    }

    public static function create_order($request) {
        $body = $request->get_json_params() ?: $request->get_params();
        $client = sanitize_text_field($body['client'] ?? '');
        $car = sanitize_text_field($body['car'] ?? '');
        $service = sanitize_text_field($body['service'] ?? '');
        $amount = (int) ($body['amount'] ?? 0);
        $status = sanitize_text_field($body['status'] ?? 'В работе');
        $status_map = ['Новый' => 'blue', 'В работе' => 'blue', 'Согласование' => 'orange', 'Ожидает запчасть' => 'orange', 'Готов' => 'green', 'Архив' => 'gray'];
        $status_type = sanitize_text_field($body['statusType'] ?? AutoProfi_CPT::resolve_status_type($status, $status_map, 'blue'));

        if ($client === '' || $car === '' || $service === '') {
            return new WP_Error('validation_error', 'Заполните клиента, автомобиль и услуги.', ['status' => 400]);
        }

        $order_number = sanitize_text_field($body['orderNumber'] ?? '');
        if ($order_number === '') {
            $max_num = 2481;
            foreach (self::get_all_posts('ap_order') as $p) {
                $num = (string) get_post_meta($p->ID, '_ap_order_number', true);
                if (preg_match('/^ЗН-(\d+)$/u', $num, $m)) {
                    $parsed = (int) $m[1];
                    if ($parsed > $max_num) {
                        $max_num = $parsed;
                    }
                }
            }
            $order_number = 'ЗН-' . ($max_num + 1);
        }

        $post_id = wp_insert_post([
            'post_type'   => 'ap_order',
            'post_title'  => "{$order_number} · {$client}",
            'post_status' => 'publish',
        ]);
        update_post_meta($post_id, '_ap_order_number', $order_number);
        update_post_meta($post_id, '_ap_client', $client);
        update_post_meta($post_id, '_ap_car', $car);
        update_post_meta($post_id, '_ap_service', $service);
        update_post_meta($post_id, '_ap_amount', $amount);
        update_post_meta($post_id, '_ap_status', $status);
        update_post_meta($post_id, '_ap_status_type', $status_type);
        update_post_meta($post_id, '_ap_services_cost', (int) ($body['servicesCost'] ?? $amount));
        update_post_meta($post_id, '_ap_parts_cost', (int) ($body['partsCost'] ?? 0));
        update_post_meta($post_id, '_ap_payment_status', sanitize_text_field($body['paymentStatus'] ?? 'Ожидает'));
        update_post_meta($post_id, '_ap_notes', sanitize_textarea_field($body['notes'] ?? ''));

        return new WP_REST_Response(self::format_order(get_post($post_id)), 201);
    }

    public static function update_order($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_order') {
            return new WP_Error('not_found', 'Заказ не найден', ['status' => 404]);
        }
        $body = $request->get_json_params() ?: $request->get_params();
        $status_map = ['Новый' => 'blue', 'В работе' => 'blue', 'Согласование' => 'orange', 'Ожидает запчасть' => 'orange', 'Готов' => 'green', 'Архив' => 'gray'];
        if (isset($body['status']) && !isset($body['statusType'])) {
            $body['statusType'] = AutoProfi_CPT::resolve_status_type($body['status'], $status_map, 'blue');
        }
        $map = [
            'orderNumber' => '_ap_order_number', 'client' => '_ap_client', 'car' => '_ap_car', 'service' => '_ap_service',
            'amount' => '_ap_amount', 'status' => '_ap_status', 'statusType' => '_ap_status_type',
            'servicesCost' => '_ap_services_cost', 'partsCost' => '_ap_parts_cost', 'paymentStatus' => '_ap_payment_status', 'notes' => '_ap_notes',
        ];
        foreach ($map as $field => $meta_key) {
            if (isset($body[$field])) {
                update_post_meta($post->ID, $meta_key, sanitize_text_field($body[$field]));
            }
        }
        return rest_ensure_response(self::format_order(get_post($post->ID)));
    }

    public static function delete_order($request) {
        return self::delete_post_by_id($request['id'], 'ap_order', 'Заказ не найден');
    }

    // ---- Clients ----

    public static function get_clients($request) {
        $search = (string) $request->get_param('search');
        $page = max(1, (int) ($request->get_param('page') ?: 1));
        $limit = min(100, max(1, (int) ($request->get_param('limit') ?: 50)));

        $all = array_map([__CLASS__, 'format_client'], self::get_all_posts('ap_client'));
        $filtered = array_values(array_filter($all, fn($c) => self::matches_search($c, ['name', 'phone', 'car'], $search)));
        $total = count($filtered);
        $pages = max(1, (int) ceil($total / $limit));
        $offset = ($page - 1) * $limit;

        return rest_ensure_response([
            'clients' => array_slice($filtered, $offset, $limit),
            'total'   => $total,
            'page'    => $page,
            'pages'   => $pages,
        ]);
    }

    public static function get_client($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_client') {
            return new WP_Error('not_found', 'Клиент не найден', ['status' => 404]);
        }
        return rest_ensure_response(self::format_client($post));
    }

    public static function create_client($request) {
        $body = $request->get_json_params() ?: $request->get_params();
        $name = sanitize_text_field($body['name'] ?? '');
        $phone = sanitize_text_field($body['phone'] ?? '');
        if ($name === '' || $phone === '') {
            return new WP_Error('validation_error', 'Укажите ФИО и телефон клиента.', ['status' => 400]);
        }
        $initials = sanitize_text_field($body['initials'] ?? AutoProfi_CPT::generate_initials($name));
        $post_id = wp_insert_post([
            'post_type'   => 'ap_client',
            'post_title'  => $name,
            'post_status' => 'publish',
        ]);
        update_post_meta($post_id, '_ap_initials', $initials);
        update_post_meta($post_id, '_ap_subtitle', sanitize_text_field($body['subtitle'] ?? 'Новый клиент'));
        update_post_meta($post_id, '_ap_phone', $phone);
        update_post_meta($post_id, '_ap_car', sanitize_text_field($body['car'] ?? ''));
        update_post_meta($post_id, '_ap_visits_count', (int) ($body['visitsCount'] ?? 1));
        update_post_meta($post_id, '_ap_last_visit', sanitize_text_field($body['lastVisit'] ?? 'Сегодня'));

        return new WP_REST_Response(self::format_client(get_post($post_id)), 201);
    }

    public static function update_client($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_client') {
            return new WP_Error('not_found', 'Клиент не найден', ['status' => 404]);
        }
        $body = $request->get_json_params() ?: $request->get_params();
        if (isset($body['name'])) {
            wp_update_post(['ID' => $post->ID, 'post_title' => sanitize_text_field($body['name'])]);
        }
        $map = ['initials' => '_ap_initials', 'subtitle' => '_ap_subtitle', 'phone' => '_ap_phone', 'car' => '_ap_car', 'visitsCount' => '_ap_visits_count', 'lastVisit' => '_ap_last_visit'];
        foreach ($map as $field => $meta_key) {
            if (isset($body[$field])) {
                update_post_meta($post->ID, $meta_key, sanitize_text_field($body[$field]));
            }
        }
        return rest_ensure_response(self::format_client(get_post($post->ID)));
    }

    public static function delete_client($request) {
        return self::delete_post_by_id($request['id'], 'ap_client', 'Клиент не найден');
    }

    // ---- Vehicles ----

    public static function get_vehicles($request) {
        $search = (string) $request->get_param('search');
        $status = (string) $request->get_param('status');
        $all = array_map([__CLASS__, 'format_vehicle'], self::get_all_posts('ap_vehicle'));
        $filtered = array_values(array_filter($all, function ($v) use ($search, $status) {
            if ($status !== '' && $status !== 'Все автомобили' && $status !== 'Все' && $v['status'] !== $status) {
                return false;
            }
            return self::matches_search($v, ['model', 'plate', 'owner'], $search);
        }));
        return rest_ensure_response($filtered);
    }

    public static function get_vehicle($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_vehicle') {
            return new WP_Error('not_found', 'Автомобиль не найден', ['status' => 404]);
        }
        return rest_ensure_response(self::format_vehicle($post));
    }

    public static function create_vehicle($request) {
        $body = $request->get_json_params() ?: $request->get_params();
        $model = sanitize_text_field($body['model'] ?? '');
        $plate = sanitize_text_field($body['plate'] ?? '');
        $owner = sanitize_text_field($body['owner'] ?? '');
        if ($model === '' || $plate === '' || $owner === '') {
            return new WP_Error('validation_error', 'Укажите модель, госномер и владельца.', ['status' => 400]);
        }
        $status = sanitize_text_field($body['status'] ?? 'В сервисе');
        $status_map = ['В сервисе' => 'blue', 'Ожидает' => 'orange', 'Готов' => 'green'];
        $status_type = sanitize_text_field($body['statusType'] ?? AutoProfi_CPT::resolve_status_type($status, $status_map, 'blue'));

        $post_id = wp_insert_post([
            'post_type'   => 'ap_vehicle',
            'post_title'  => "{$model} ({$plate})",
            'post_status' => 'publish',
        ]);
        update_post_meta($post_id, '_ap_model', $model);
        update_post_meta($post_id, '_ap_details', sanitize_text_field($body['details'] ?? ''));
        update_post_meta($post_id, '_ap_plate', $plate);
        update_post_meta($post_id, '_ap_owner', $owner);
        update_post_meta($post_id, '_ap_last_visit', sanitize_text_field($body['lastVisit'] ?? 'Сегодня'));
        update_post_meta($post_id, '_ap_repairs_count', (int) ($body['repairsCount'] ?? 1));
        update_post_meta($post_id, '_ap_status', $status);
        update_post_meta($post_id, '_ap_status_type', $status_type);

        return new WP_REST_Response(self::format_vehicle(get_post($post_id)), 201);
    }

    public static function update_vehicle($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_vehicle') {
            return new WP_Error('not_found', 'Автомобиль не найден', ['status' => 404]);
        }
        $body = $request->get_json_params() ?: $request->get_params();
        $map = ['model' => '_ap_model', 'details' => '_ap_details', 'plate' => '_ap_plate', 'owner' => '_ap_owner', 'lastVisit' => '_ap_last_visit', 'repairsCount' => '_ap_repairs_count', 'status' => '_ap_status', 'statusType' => '_ap_status_type'];
        foreach ($map as $field => $meta_key) {
            if (isset($body[$field])) {
                update_post_meta($post->ID, $meta_key, sanitize_text_field($body[$field]));
            }
        }
        return rest_ensure_response(self::format_vehicle(get_post($post->ID)));
    }

    public static function delete_vehicle($request) {
        return self::delete_post_by_id($request['id'], 'ap_vehicle', 'Автомобиль не найден');
    }

    // ---- Services ----

    public static function get_services($request) {
        $search = (string) $request->get_param('search');
        $category = (string) $request->get_param('category');
        $all = array_map([__CLASS__, 'format_service'], self::get_all_posts('ap_service'));
        $filtered = array_values(array_filter($all, function ($s) use ($search, $category) {
            if ($category !== '' && $category !== 'Все категории' && $category !== 'Все' && $s['category'] !== $category) {
                return false;
            }
            return self::matches_search($s, ['name', 'category'], $search);
        }));
        return rest_ensure_response($filtered);
    }

    public static function get_service($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_service') {
            return new WP_Error('not_found', 'Услуга не найдена', ['status' => 404]);
        }
        return rest_ensure_response(self::format_service($post));
    }

    public static function create_service($request) {
        $body = $request->get_json_params() ?: $request->get_params();
        $name = sanitize_text_field($body['name'] ?? '');
        $category = sanitize_text_field($body['category'] ?? '');
        if ($name === '' || $category === '') {
            return new WP_Error('validation_error', 'Укажите наименование и категорию услуги.', ['status' => 400]);
        }
        $status = sanitize_text_field($body['status'] ?? 'Активна');
        $status_type = sanitize_text_field($body['statusType'] ?? ($status === 'Архив' ? 'gray' : 'green'));

        $post_id = wp_insert_post([
            'post_type'   => 'ap_service',
            'post_title'  => $name,
            'post_status' => 'publish',
        ]);
        update_post_meta($post_id, '_ap_category', $category);
        update_post_meta($post_id, '_ap_norm_hours', (float) ($body['normHours'] ?? 1.0));
        update_post_meta($post_id, '_ap_price', (int) ($body['price'] ?? 0));
        update_post_meta($post_id, '_ap_status', $status);
        update_post_meta($post_id, '_ap_status_type', $status_type);

        return new WP_REST_Response(self::format_service(get_post($post_id)), 201);
    }

    public static function update_service($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_service') {
            return new WP_Error('not_found', 'Услуга не найдена', ['status' => 404]);
        }
        $body = $request->get_json_params() ?: $request->get_params();
        if (isset($body['name'])) {
            wp_update_post(['ID' => $post->ID, 'post_title' => sanitize_text_field($body['name'])]);
        }
        $map = ['category' => '_ap_category', 'normHours' => '_ap_norm_hours', 'price' => '_ap_price', 'status' => '_ap_status', 'statusType' => '_ap_status_type'];
        foreach ($map as $field => $meta_key) {
            if (isset($body[$field])) {
                update_post_meta($post->ID, $meta_key, sanitize_text_field($body[$field]));
            }
        }
        return rest_ensure_response(self::format_service(get_post($post->ID)));
    }

    public static function delete_service($request) {
        return self::delete_post_by_id($request['id'], 'ap_service', 'Услуга не найдена');
    }

    // ---- Parts ----

    public static function get_parts($request) {
        $search = (string) $request->get_param('search');
        $status = (string) $request->get_param('status');
        $all = array_map([__CLASS__, 'format_part'], self::get_all_posts('ap_part'));

        $total_count = count($all);
        $low_stock_count = count(array_filter($all, fn($p) => $p['quantity'] <= 5));

        $filtered = array_values(array_filter($all, function ($p) use ($search, $status) {
            if ($status !== '' && $status !== 'Все категории' && $status !== 'Все' && $p['status'] !== $status) {
                return false;
            }
            return self::matches_search($p, ['article', 'name', 'brand'], $search);
        }));
        usort($filtered, fn($a, $b) => strcmp($a['name'], $b['name']));

        return rest_ensure_response([
            'parts'         => $filtered,
            'totalCount'    => $total_count,
            'lowStockCount' => $low_stock_count,
        ]);
    }

    public static function get_part($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_part') {
            return new WP_Error('not_found', 'Запчасть не найдена', ['status' => 404]);
        }
        return rest_ensure_response(self::format_part($post));
    }

    public static function create_part($request) {
        $body = $request->get_json_params() ?: $request->get_params();
        $article = sanitize_text_field($body['article'] ?? '');
        $name = sanitize_text_field($body['name'] ?? '');
        $brand = sanitize_text_field($body['brand'] ?? '');
        if ($article === '' || $name === '' || $brand === '') {
            return new WP_Error('validation_error', 'Укажите артикул, наименование и бренд.', ['status' => 400]);
        }
        $qty = (int) ($body['quantity'] ?? 0);
        $computed = AutoProfi_CPT::compute_part_status($qty);

        $post_id = wp_insert_post([
            'post_type'   => 'ap_part',
            'post_title'  => $name,
            'post_status' => 'publish',
        ]);
        update_post_meta($post_id, '_ap_article', $article);
        update_post_meta($post_id, '_ap_brand', $brand);
        update_post_meta($post_id, '_ap_quantity', $qty);
        update_post_meta($post_id, '_ap_unit', sanitize_text_field($body['unit'] ?? 'шт.'));
        update_post_meta($post_id, '_ap_price', (int) ($body['price'] ?? 0));
        update_post_meta($post_id, '_ap_status', $computed['status']);
        update_post_meta($post_id, '_ap_status_type', $computed['statusType']);

        return new WP_REST_Response(self::format_part(get_post($post_id)), 201);
    }

    public static function update_part($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_part') {
            return new WP_Error('not_found', 'Запчасть не найдена', ['status' => 404]);
        }
        $body = $request->get_json_params() ?: $request->get_params();
        if (isset($body['name'])) {
            wp_update_post(['ID' => $post->ID, 'post_title' => sanitize_text_field($body['name'])]);
        }
        if (isset($body['quantity'])) {
            $computed = AutoProfi_CPT::compute_part_status((int) $body['quantity']);
            $body['status'] = $computed['status'];
            $body['statusType'] = $computed['statusType'];
        }
        $map = ['article' => '_ap_article', 'brand' => '_ap_brand', 'quantity' => '_ap_quantity', 'unit' => '_ap_unit', 'price' => '_ap_price', 'status' => '_ap_status', 'statusType' => '_ap_status_type'];
        foreach ($map as $field => $meta_key) {
            if (isset($body[$field])) {
                update_post_meta($post->ID, $meta_key, sanitize_text_field($body[$field]));
            }
        }
        return rest_ensure_response(self::format_part(get_post($post->ID)));
    }

    public static function delete_part($request) {
        return self::delete_post_by_id($request['id'], 'ap_part', 'Запчасть не найдена');
    }

    // ---- Payments ----

    public static function get_payments($request) {
        $search = (string) $request->get_param('search');
        $status = (string) $request->get_param('status');
        $all = array_map([__CLASS__, 'format_payment'], self::get_all_posts('ap_payment'));

        $services_cost = 0;
        $parts_cost = 0;
        $total_sum = 0;
        $paid_sum = 0;
        foreach ($all as $p) {
            $services_cost += $p['servicesCost'];
            $parts_cost += $p['partsCost'];
            $total_sum += $p['total'];
            if ($p['status'] === 'Оплачено') {
                $paid_sum += $p['total'];
            }
        }

        $filtered = array_values(array_filter($all, function ($p) use ($search, $status) {
            if ($status !== '' && $status !== 'Все оплаты' && $status !== 'Все' && $p['status'] !== $status) {
                return false;
            }
            return self::matches_search($p, ['orderNumber', 'client'], $search);
        }));

        return rest_ensure_response([
            'payments' => $filtered,
            'stats'    => [
                'servicesCost' => $services_cost,
                'partsCost'    => $parts_cost,
                'totalSum'     => $total_sum,
                'paidSum'      => $paid_sum,
            ],
        ]);
    }

    public static function get_payment($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_payment') {
            return new WP_Error('not_found', 'Запись об оплате не найдена', ['status' => 404]);
        }
        return rest_ensure_response(self::format_payment($post));
    }

    public static function create_payment($request) {
        $body = $request->get_json_params() ?: $request->get_params();
        $order_num = sanitize_text_field($body['orderNumber'] ?? '');
        $client = sanitize_text_field($body['client'] ?? '');
        if ($order_num === '' || $client === '') {
            return new WP_Error('validation_error', 'Укажите номер заказа и клиента.', ['status' => 400]);
        }
        $srv_cost = (int) ($body['servicesCost'] ?? 0);
        $prt_cost = (int) ($body['partsCost'] ?? 0);
        $total = isset($body['total']) ? (int) $body['total'] : ($srv_cost + $prt_cost);
        $status = sanitize_text_field($body['status'] ?? 'Ожидает');
        $status_map = ['Оплачено' => 'green', 'При выдаче' => 'blue', 'Ожидает' => 'orange'];
        $status_type = sanitize_text_field($body['statusType'] ?? AutoProfi_CPT::resolve_status_type($status, $status_map, 'orange'));

        $post_id = wp_insert_post([
            'post_type'   => 'ap_payment',
            'post_title'  => "{$order_num} — {$client}",
            'post_status' => 'publish',
        ]);
        update_post_meta($post_id, '_ap_order_number', $order_num);
        update_post_meta($post_id, '_ap_client', $client);
        update_post_meta($post_id, '_ap_services_cost', $srv_cost);
        update_post_meta($post_id, '_ap_parts_cost', $prt_cost);
        update_post_meta($post_id, '_ap_total', $total);
        update_post_meta($post_id, '_ap_status', $status);
        update_post_meta($post_id, '_ap_status_type', $status_type);

        return new WP_REST_Response(self::format_payment(get_post($post_id)), 201);
    }

    public static function update_payment($request) {
        $post = get_post((int) $request['id']);
        if (!$post || $post->post_type !== 'ap_payment') {
            return new WP_Error('not_found', 'Запись об оплате не найдена', ['status' => 404]);
        }
        $body = $request->get_json_params() ?: $request->get_params();
        $map = ['orderNumber' => '_ap_order_number', 'client' => '_ap_client', 'servicesCost' => '_ap_services_cost', 'partsCost' => '_ap_parts_cost', 'total' => '_ap_total', 'status' => '_ap_status', 'statusType' => '_ap_status_type'];
        foreach ($map as $field => $meta_key) {
            if (isset($body[$field])) {
                update_post_meta($post->ID, $meta_key, sanitize_text_field($body[$field]));
            }
        }
        return rest_ensure_response(self::format_payment(get_post($post->ID)));
    }

    public static function delete_payment($request) {
        return self::delete_post_by_id($request['id'], 'ap_payment', 'Запись об оплате не найдена');
    }

    // ---- Settings ----

    public static function get_settings() {
        $defaults = [
            'companyName'     => 'АвтоПрофи Сервис',
            'phone'           => '+7 (495) 120-45-60',
            'address'         => 'Москва, ул. Автозаводская, 18',
            'scheduleWeekday' => '08:00 — 20:00',
            'scheduleWeekend' => '09:00 — 18:00',
        ];
        $saved = get_option('autoprofi_settings', []);
        return rest_ensure_response(wp_parse_args(is_array($saved) ? $saved : [], $defaults));
    }

    public static function update_settings($request) {
        $body = $request->get_json_params() ?: $request->get_params();
        $current = self::get_settings()->get_data();
        $keys = ['companyName', 'phone', 'address', 'scheduleWeekday', 'scheduleWeekend'];
        foreach ($keys as $key) {
            if (isset($body[$key])) {
                $current[$key] = sanitize_text_field($body[$key]);
            }
        }
        update_option('autoprofi_settings', $current);
        return rest_ensure_response($current);
    }
}
