<?php

if (!defined('ABSPATH')) {
    exit;
}

class AutoProfi_Toolkit_Client_Tracker {

    public static function init() {
        add_shortcode('autoprofi_order_status', [__CLASS__, 'render_shortcode']);
        add_action('rest_api_init', [__CLASS__, 'register_routes']);

        // Enrich clients & orders via autoprofi-cms filter hooks
        add_filter('autoprofi_format_client', [__CLASS__, 'attach_client_loyalty'], 10, 2);
        add_filter('autoprofi_format_order', [__CLASS__, 'attach_order_print_url'], 10, 2);

        // Add Loyalty column in WP Admin ap_client table
        add_filter('manage_ap_client_posts_columns', [__CLASS__, 'add_loyalty_admin_column'], 20);
        add_action('manage_ap_client_posts_custom_column', [__CLASS__, 'render_loyalty_admin_column'], 20, 2);
    }

    public static function calculate_loyalty($visits_count) {
        $opts = autoprofi_toolkit_get_options();
        $visits = (int) $visits_count;
        if ($visits >= (int) $opts['gold_visits']) {
            return [
                'tier'      => 'Золотой',
                'discount'  => (int) $opts['gold_discount'],
                'badgeType' => 'orange',
            ];
        }
        if ($visits >= (int) $opts['silver_visits']) {
            return [
                'tier'      => 'Серебряный',
                'discount'  => (int) $opts['silver_discount'],
                'badgeType' => 'blue',
            ];
        }
        return [
            'tier'      => 'Базовый',
            'discount'  => 0,
            'badgeType' => 'gray',
        ];
    }

    public static function attach_client_loyalty($data, $post) {
        $loyalty = self::calculate_loyalty($data['visitsCount'] ?? 1);
        $data['loyaltyTier']      = $loyalty['tier'];
        $data['loyaltyDiscount']  = $loyalty['discount'];
        $data['loyaltyBadgeType'] = $loyalty['badgeType'];
        return $data;
    }

    public static function attach_order_print_url($data, $post) {
        $data['printUrl'] = AutoProfi_Toolkit_Order_Docs::get_print_url($post->ID, 'order');
        $data['actUrl']   = AutoProfi_Toolkit_Order_Docs::get_print_url($post->ID, 'act');
        return $data;
    }

    public static function add_loyalty_admin_column($columns) {
        $columns['ap_loyalty'] = 'Лояльность';
        return $columns;
    }

    public static function render_loyalty_admin_column($column, $post_id) {
        if ($column !== 'ap_loyalty') {
            return;
        }
        $visits = (int) (get_post_meta($post_id, '_ap_visits_count', true) ?: 1);
        $loyalty = self::calculate_loyalty($visits);
        echo esc_html("{$loyalty['tier']} ({$loyalty['discount']}%)");
    }

    public static function register_routes() {
        register_rest_route('autoprofi-toolkit/v1', '/track', [
            'methods'             => 'GET',
            'callback'            => [__CLASS__, 'track_order'],
            'permission_callback' => '__return_true',
        ]);
    }

    private static function compute_stage($status) {
        if (in_array($status, ['Готов', 'Архив'], true)) {
            return 4;
        }
        if (mb_stripos($status, 'ожидает', 0, 'UTF-8') !== false) {
            return 3;
        }
        if ($status === 'В работе') {
            return 2;
        }
        return 1;
    }

    public static function track_order($request) {
        $q = trim((string) $request->get_param('q'));
        if ($q === '') {
            return new WP_Error('validation_error', 'Введите номер заказ-наряда или госномер автомобиля.', ['status' => 400]);
        }

        $orders = get_posts([
            'post_type'      => 'ap_order',
            'post_status'    => 'publish',
            'posts_per_page' => -1,
        ]);

        $matches = [];
        foreach ($orders as $post) {
            $order_num = (string) get_post_meta($post->ID, '_ap_order_number', true);
            $car       = (string) get_post_meta($post->ID, '_ap_car', true);
            $client    = (string) get_post_meta($post->ID, '_ap_client', true);
            if (
                mb_stripos($order_num, $q, 0, 'UTF-8') !== false ||
                mb_stripos($car, $q, 0, 'UTF-8') !== false
            ) {
                $status = (string) get_post_meta($post->ID, '_ap_status', true) ?: 'В работе';
                $matches[] = [
                    '_id'           => (string) $post->ID,
                    'orderNumber'   => $order_num,
                    'client'        => $client,
                    'car'           => $car,
                    'service'       => (string) get_post_meta($post->ID, '_ap_service', true),
                    'amount'        => (int) get_post_meta($post->ID, '_ap_amount', true),
                    'status'        => $status,
                    'statusType'    => (string) get_post_meta($post->ID, '_ap_status_type', true) ?: 'blue',
                    'paymentStatus' => (string) get_post_meta($post->ID, '_ap_payment_status', true) ?: 'Ожидает',
                    'stage'         => self::compute_stage($status),
                    'printUrl'      => AutoProfi_Toolkit_Order_Docs::get_print_url($post->ID, 'order'),
                ];
            }
        }

        return rest_ensure_response(['query' => $q, 'results' => $matches]);
    }

    public static function render_shortcode() {
        $q = isset($_GET['q']) ? sanitize_text_field(wp_unslash($_GET['q'])) : '';
        $initial = null;
        if ($q !== '') {
            $req = new WP_REST_Request('GET', '/autoprofi-toolkit/v1/track');
            $req->set_param('q', $q);
            $res = self::track_order($req);
            if (!is_wp_error($res)) {
                $initial = $res->get_data()['results'] ?? [];
            }
        }

        $opts = autoprofi_toolkit_get_options();
        ob_start();
        ?>
        <div class="ap-tracker-wrap" id="ap-toolkit-tracker">
            <div class="card ap-tracker-search-card">
                <form class="ap-tracker-form" id="ap-tracker-form">
                    <div class="search ap-tracker-input-wrap">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
                        <input type="text" id="ap-tracker-input" name="q" value="<?php echo esc_attr($q); ?>" placeholder="Введите номер заказа (например, ЗН-2481) или госномер (А777МР)" required>
                    </div>
                    <button type="submit" class="button button-primary">Проверить статус</button>
                </form>
                <div class="ap-tracker-hints">
                    Быстрый пример:
                    <button type="button" class="button button-ghost ap-tracker-sample" data-sample="ЗН-2481">ЗН-2481</button>
                    <button type="button" class="button button-ghost ap-tracker-sample" data-sample="ЗН-2479">ЗН-2479</button>
                    <button type="button" class="button button-ghost ap-tracker-sample" data-sample="ЗН-2478">ЗН-2478</button>
                </div>
            </div>

            <div id="ap-tracker-results">
                <?php if ($initial !== null) : ?>
                    <?php if (empty($initial)) : ?>
                        <div class="card empty-state">По запросу «<?php echo esc_html($q); ?>» заказы не найдены.</div>
                    <?php else : ?>
                        <?php foreach ($initial as $item) :
                            $stage = (int) $item['stage'];
                            $steps = [
                                1 => 'Принят / Согласование',
                                2 => 'В работе',
                                3 => 'Ожидает запчасть',
                                4 => 'Готов к выдаче',
                            ];
                            ?>
                            <div class="card ap-tracker-result-card">
                                <div class="card-header">
                                    <div>
                                        <h2>Заказ <span class="order-number"><?php echo esc_html($item['orderNumber']); ?></span> · <?php echo esc_html($item['car']); ?></h2>
                                        <p><?php echo esc_html($item['client']); ?> · <?php echo esc_html($item['service']); ?></p>
                                    </div>
                                    <a href="<?php echo esc_url($item['printUrl']); ?>" target="_blank" class="button button-secondary">Печать ЗН</a>
                                </div>
                                <div class="ap-tracker-body">
                                    <div class="ap-tracker-steps">
                                        <?php foreach ($steps as $idx => $label) :
                                            $cls = $idx < $stage ? 'done' : ($idx === $stage ? 'current' : '');
                                            ?>
                                            <div class="ap-tracker-step <?php echo esc_attr($cls); ?>">
                                                <span class="ap-step-dot"><?php echo esc_html((string) $idx); ?></span>
                                                <span><?php echo esc_html($label); ?></span>
                                            </div>
                                        <?php endforeach; ?>
                                    </div>
                                    <div class="ap-tracker-meta">
                                        <span>Текущий статус: <b><?php echo esc_html($item['status']); ?></b></span>
                                        <span>Сумма: <b><?php echo esc_html(number_format((int) $item['amount'], 0, ',', ' ')); ?> ₽</b></span>
                                        <span>Оплата: <b><?php echo esc_html($item['paymentStatus']); ?></b></span>
                                    </div>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    <?php endif; ?>
                <?php endif; ?>
            </div>

            <div class="card ap-loyalty-info-card">
                <div class="card-header">
                    <div>
                        <h2>Программа лояльности «АвтоПрофи»</h2>
                        <p>Скидка рассчитывается автоматически по истории обращений клиента</p>
                    </div>
                </div>
                <div class="ap-loyalty-tiers">
                    <div class="ap-loyalty-tier">
                        <span class="status status-gray"><span class="status-dot"></span>Базовый</span>
                        <b>0% скидка</b>
                        <p>До <?php echo esc_html((string) ($opts['silver_visits'] - 1)); ?> визитов в сервис</p>
                    </div>
                    <div class="ap-loyalty-tier">
                        <span class="status status-blue"><span class="status-dot"></span>Серебряный</span>
                        <b><?php echo esc_html((string) $opts['silver_discount']); ?>% скидка</b>
                        <p>От <?php echo esc_html((string) $opts['silver_visits']); ?> визитов</p>
                    </div>
                    <div class="ap-loyalty-tier">
                        <span class="status status-orange"><span class="status-dot"></span>Золотой</span>
                        <b><?php echo esc_html((string) $opts['gold_discount']); ?>% скидка</b>
                        <p>От <?php echo esc_html((string) $opts['gold_visits']); ?> визитов</p>
                    </div>
                </div>
            </div>
        </div>
        <?php
        return ob_get_clean();
    }
}
