<?php

if (!defined('ABSPATH')) {
    exit;
}

class AutoProfi_Toolkit_Calculator {

    public static function init() {
        add_shortcode('autoprofi_calculator', [__CLASS__, 'render_shortcode']);
        add_action('rest_api_init', [__CLASS__, 'register_routes']);
    }

    public static function register_routes() {
        register_rest_route('autoprofi-toolkit/v1', '/book', [
            'methods'             => 'POST',
            'callback'            => [__CLASS__, 'handle_booking'],
            'permission_callback' => [__CLASS__, 'can_book'],
        ]);
    }

    public static function can_book($request) {
        if (current_user_can('edit_posts')) {
            return true;
        }
        $nonce = $request->get_header('X-AutoProfi-Toolkit-Nonce');
        if ($nonce && wp_verify_nonce($nonce, 'autoprofi_toolkit_action')) {
            return true;
        }
        return new WP_Error('rest_forbidden', 'Неверный токен безопасности.', ['status' => 403]);
    }

    public static function handle_booking($request) {
        $body = $request->get_json_params() ?: $request->get_params();

        $client_name = sanitize_text_field($body['client'] ?? '');
        $phone       = sanitize_text_field($body['phone'] ?? '');
        $car_model   = sanitize_text_field($body['carModel'] ?? '');
        $plate       = sanitize_text_field($body['plate'] ?? '');
        $time        = sanitize_text_field($body['time'] ?? '11:00');
        $master      = sanitize_text_field($body['master'] ?? 'М. Соколов');
        $service_ids = array_map('intval', (array) ($body['serviceIds'] ?? []));
        $part_ids    = array_map('intval', (array) ($body['partIds'] ?? []));

        if ($client_name === '' || $phone === '' || $car_model === '') {
            return new WP_Error('validation_error', 'Заполните ФИО клиента, телефон и автомобиль.', ['status' => 400]);
        }
        if (empty($service_ids)) {
            return new WP_Error('validation_error', 'Выберите хотя бы одну услугу для расчёта.', ['status' => 400]);
        }

        $opts = autoprofi_toolkit_get_options();
        $coeff = (float) $opts['norm_hour_coeff'];
        $online_discount_pct = (float) $opts['online_discount'];

        $services_cost = 0;
        $total_hours = 0.0;
        $service_names = [];

        foreach ($service_ids as $sid) {
            $post = get_post($sid);
            if ($post && $post->post_type === 'ap_service') {
                $price = (int) get_post_meta($sid, '_ap_price', true);
                $hours = (float) get_post_meta($sid, '_ap_norm_hours', true);
                $services_cost += (int) round($price * $coeff);
                $total_hours += $hours;
                $service_names[] = $post->post_title;
            }
        }

        $parts_cost = 0;
        $part_names = [];
        foreach ($part_ids as $pid) {
            $post = get_post($pid);
            if ($post && $post->post_type === 'ap_part') {
                $price = (int) get_post_meta($pid, '_ap_price', true);
                $parts_cost += $price;
                $part_names[] = $post->post_title;
            }
        }

        if (empty($service_names)) {
            return new WP_Error('validation_error', 'Выбранные услуги не найдены.', ['status' => 400]);
        }

        $subtotal = $services_cost + $parts_cost;
        $discount_amount = (int) round($subtotal * ($online_discount_pct / 100));
        $total_amount = max(0, $subtotal - $discount_amount);

        $car_label = $plate !== '' ? "{$car_model} · {$plate}" : $car_model;
        $service_summary = count($service_names) > 1
            ? $service_names[0] . ' (+' . (count($service_names) - 1) . ')'
            : $service_names[0];

        // 1. Create Appointment
        $app_id = wp_insert_post([
            'post_type'   => 'ap_appointment',
            'post_title'  => "{$time} — {$client_name}",
            'post_status' => 'publish',
        ]);
        update_post_meta($app_id, '_ap_time', $time);
        update_post_meta($app_id, '_ap_client', $client_name);
        update_post_meta($app_id, '_ap_car', $car_label);
        update_post_meta($app_id, '_ap_service', $service_summary);
        update_post_meta($app_id, '_ap_master', $master);
        update_post_meta($app_id, '_ap_status', 'Запланирован');
        update_post_meta($app_id, '_ap_status_type', 'gray');
        update_post_meta($app_id, '_ap_source', 'online_calculator');

        // 2. Generate next Order Number and create Order
        $max_num = 2481;
        $existing_orders = get_posts(['post_type' => 'ap_order', 'post_status' => 'publish', 'posts_per_page' => -1]);
        foreach ($existing_orders as $o) {
            $num = (string) get_post_meta($o->ID, '_ap_order_number', true);
            if (preg_match('/^ЗН-(\d+)$/u', $num, $m)) {
                $max_num = max($max_num, (int) $m[1]);
            }
        }
        $order_number = 'ЗН-' . ($max_num + 1);

        $notes_lines = ['Онлайн-калькулятор ТО:'];
        $notes_lines[] = 'Работы: ' . implode(', ', $service_names) . " ({$total_hours} н/ч)";
        if (!empty($part_names)) {
            $notes_lines[] = 'Запчасти: ' . implode(', ', $part_names);
        }
        if ($discount_amount > 0) {
            $notes_lines[] = "Скидка за онлайн-запись ({$online_discount_pct}%): -" . number_format($discount_amount, 0, ',', ' ') . ' ₽';
        }
        $notes_lines[] = "Телефон: {$phone}";

        $order_id = wp_insert_post([
            'post_type'   => 'ap_order',
            'post_title'  => "{$order_number} · {$client_name}",
            'post_status' => 'publish',
        ]);
        update_post_meta($order_id, '_ap_order_number', $order_number);
        update_post_meta($order_id, '_ap_client', $client_name);
        update_post_meta($order_id, '_ap_car', $car_label);
        update_post_meta($order_id, '_ap_service', $service_summary);
        update_post_meta($order_id, '_ap_services_cost', $services_cost);
        update_post_meta($order_id, '_ap_parts_cost', $parts_cost);
        update_post_meta($order_id, '_ap_amount', $total_amount);
        update_post_meta($order_id, '_ap_status', 'Новый');
        update_post_meta($order_id, '_ap_status_type', 'blue');
        update_post_meta($order_id, '_ap_payment_status', 'Ожидает');
        update_post_meta($order_id, '_ap_notes', implode("\n", $notes_lines));

        // 3. Create client if not already in database
        $existing_clients = get_posts(['post_type' => 'ap_client', 'post_status' => 'publish', 'posts_per_page' => -1]);
        $found_client = false;
        foreach ($existing_clients as $c) {
            if (mb_strtolower($c->post_title, 'UTF-8') === mb_strtolower($client_name, 'UTF-8')) {
                $found_client = true;
                break;
            }
        }
        if (!$found_client) {
            $initials = class_exists('AutoProfi_CPT') ? AutoProfi_CPT::generate_initials($client_name) : 'КЛ';
            $cid = wp_insert_post([
                'post_type'   => 'ap_client',
                'post_title'  => $client_name,
                'post_status' => 'publish',
            ]);
            update_post_meta($cid, '_ap_initials', $initials);
            update_post_meta($cid, '_ap_subtitle', 'Онлайн-запись');
            update_post_meta($cid, '_ap_phone', $phone);
            update_post_meta($cid, '_ap_car', $car_label);
            update_post_meta($cid, '_ap_visits_count', 1);
            update_post_meta($cid, '_ap_last_visit', 'Сегодня');
        }

        return new WP_REST_Response([
            'appointmentId' => (string) $app_id,
            'orderId'       => (string) $order_id,
            'orderNumber'   => $order_number,
            'totalAmount'   => $total_amount,
            'trackerUrl'    => home_url('/tracker/?q=' . rawurlencode($order_number)),
            'printUrl'      => add_query_arg(['ap_print_order' => $order_id], home_url('/')),
        ], 201);
    }

    public static function render_shortcode() {
        $opts = autoprofi_toolkit_get_options();
        $coeff = (float) $opts['norm_hour_coeff'];
        $discount = (float) $opts['online_discount'];

        $services = get_posts([
            'post_type'      => 'ap_service',
            'post_status'    => 'publish',
            'posts_per_page' => -1,
            'orderby'        => 'title',
            'order'          => 'ASC',
        ]);
        $parts = get_posts([
            'post_type'      => 'ap_part',
            'post_status'    => 'publish',
            'posts_per_page' => -1,
            'orderby'        => 'title',
            'order'          => 'ASC',
        ]);

        ob_start();
        ?>
        <div class="ap-calc-grid" id="ap-toolkit-calculator" data-discount="<?php echo esc_attr((string) $discount); ?>" data-coeff="<?php echo esc_attr((string) $coeff); ?>">
            <form class="ap-calc-form" id="ap-calc-booking-form">
                <div class="card ap-calc-section">
                    <div class="card-header">
                        <div>
                            <h2>1. Выбор работ и услуг</h2>
                            <p>Отметьте необходимые операции из прайс-листа сервиса</p>
                        </div>
                    </div>
                    <div class="ap-calc-checklist">
                        <?php foreach ($services as $srv) :
                            $status = get_post_meta($srv->ID, '_ap_status', true);
                            if ($status === 'Архив') {
                                continue;
                            }
                            $price = (int) round((int) get_post_meta($srv->ID, '_ap_price', true) * $coeff);
                            $hours = (float) get_post_meta($srv->ID, '_ap_norm_hours', true);
                            $cat   = (string) get_post_meta($srv->ID, '_ap_category', true);
                            ?>
                            <label class="ap-calc-item">
                                <input type="checkbox" name="serviceIds[]" value="<?php echo esc_attr((string) $srv->ID); ?>" data-price="<?php echo esc_attr((string) $price); ?>" data-hours="<?php echo esc_attr((string) $hours); ?>">
                                <div class="ap-calc-item-info">
                                    <b><?php echo esc_html($srv->post_title); ?></b>
                                    <span><?php echo esc_html($cat); ?> · <?php echo esc_html(str_replace('.', ',', number_format($hours, 1))); ?> н/ч</span>
                                </div>
                                <strong class="ap-calc-price"><?php echo esc_html(number_format($price, 0, ',', ' ')); ?> ₽</strong>
                            </label>
                        <?php endforeach; ?>
                    </div>
                </div>

                <div class="card ap-calc-section">
                    <div class="card-header">
                        <div>
                            <h2>2. Запчасти и расходники (опционально)</h2>
                            <p>Позиции в наличии на складе автосервиса</p>
                        </div>
                    </div>
                    <div class="ap-calc-checklist">
                        <?php foreach ($parts as $prt) :
                            $qty = (int) get_post_meta($prt->ID, '_ap_quantity', true);
                            if ($qty <= 0) {
                                continue;
                            }
                            $price = (int) get_post_meta($prt->ID, '_ap_price', true);
                            $brand = (string) get_post_meta($prt->ID, '_ap_brand', true);
                            $unit  = (string) get_post_meta($prt->ID, '_ap_unit', true) ?: 'шт.';
                            ?>
                            <label class="ap-calc-item">
                                <input type="checkbox" name="partIds[]" value="<?php echo esc_attr((string) $prt->ID); ?>" data-part-price="<?php echo esc_attr((string) $price); ?>">
                                <div class="ap-calc-item-info">
                                    <b><?php echo esc_html($prt->post_title); ?></b>
                                    <span><?php echo esc_html($brand); ?> · остаток: <?php echo esc_html("{$qty} {$unit}"); ?></span>
                                </div>
                                <strong class="ap-calc-price"><?php echo esc_html(number_format($price, 0, ',', ' ')); ?> ₽</strong>
                            </label>
                        <?php endforeach; ?>
                    </div>
                </div>

                <div class="card ap-calc-section">
                    <div class="card-header">
                        <div>
                            <h2>3. Данные автомобиля и времени визита</h2>
                            <p>Заявка автоматически создаст запись и предварительный заказ-наряд</p>
                        </div>
                    </div>
                    <div class="form-grid">
                        <label>
                            <span>ФИО клиента *</span>
                            <input type="text" name="client" required placeholder="Сергей Волков">
                        </label>
                        <label>
                            <span>Телефон *</span>
                            <input type="text" name="phone" required placeholder="+7 999 555-33-22">
                        </label>
                        <label>
                            <span>Марка и модель автомобиля *</span>
                            <input type="text" name="carModel" required placeholder="Volkswagen Tiguan">
                        </label>
                        <label>
                            <span>Госномер</span>
                            <input type="text" name="plate" placeholder="Е555КХ 77">
                        </label>
                        <label>
                            <span>Желаемое время</span>
                            <select name="time" class="form-input">
                                <option value="09:00">09:00</option>
                                <option value="10:30">10:30</option>
                                <option value="12:00">12:00</option>
                                <option value="14:30" selected>14:30</option>
                                <option value="16:00">16:00</option>
                                <option value="17:30">17:30</option>
                            </select>
                        </label>
                        <label>
                            <span>Предпочитаемый мастер</span>
                            <select name="master" class="form-input">
                                <option value="М. Соколов">М. Соколов</option>
                                <option value="А. Климов">А. Климов</option>
                                <option value="И. Белов">И. Белов</option>
                            </select>
                        </label>
                    </div>
                </div>
            </form>

            <aside class="ap-calc-summary-col">
                <div class="card ap-calc-summary-card">
                    <div class="card-header">
                        <div>
                            <h2>Предварительный расчёт</h2>
                            <p>С учётом скидки <?php echo esc_html((string) $discount); ?>% за онлайн-запись</p>
                        </div>
                    </div>
                    <div class="ap-calc-summary-body">
                        <div class="ap-calc-row">
                            <span>Трудоёмкость</span>
                            <b id="ap-calc-hours">0,0 н/ч</b>
                        </div>
                        <div class="ap-calc-row">
                            <span>Стоимость работ</span>
                            <b id="ap-calc-services-sum">0 ₽</b>
                        </div>
                        <div class="ap-calc-row">
                            <span>Запчасти и материалы</span>
                            <b id="ap-calc-parts-sum">0 ₽</b>
                        </div>
                        <div class="ap-calc-row discount">
                            <span>Онлайн-скидка (<?php echo esc_html((string) $discount); ?>%)</span>
                            <b id="ap-calc-discount-sum">0 ₽</b>
                        </div>
                        <div class="ap-calc-total">
                            <span>Итого к оплате</span>
                            <strong id="ap-calc-total-sum">0 ₽</strong>
                        </div>

                        <div class="alert-banner error" id="ap-calc-error" hidden></div>
                        <div class="alert-banner success" id="ap-calc-success" hidden></div>

                        <button type="submit" form="ap-calc-booking-form" class="button button-primary ap-calc-submit" id="ap-calc-submit-btn">
                            Оформить онлайн-запись
                        </button>
                    </div>
                </div>
            </aside>
        </div>
        <?php
        return ob_get_clean();
    }
}
