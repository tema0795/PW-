<?php

if (!defined('ABSPATH')) {
    exit;
}

class AutoProfi_Seeder {

    public static function seed_all($force = false) {
        if ($force) {
            $types = ['ap_appointment', 'ap_order', 'ap_client', 'ap_vehicle', 'ap_service', 'ap_part', 'ap_payment'];
            foreach ($types as $type) {
                $existing = get_posts(['post_type' => $type, 'post_status' => 'any', 'numberposts' => -1, 'fields' => 'ids']);
                foreach ($existing as $id) {
                    wp_delete_post($id, true);
                }
            }
        }

        self::seed_appointments();
        self::seed_orders();
        self::seed_clients();
        self::seed_vehicles();
        self::seed_services();
        self::seed_parts();
        self::seed_payments();
        self::seed_settings();
    }

    private static function count_type($post_type) {
        $counts = wp_count_posts($post_type);
        return isset($counts->publish) ? (int) $counts->publish : 0;
    }

    private static function insert_record($post_type, $title, $meta) {
        $post_id = wp_insert_post([
            'post_type'   => $post_type,
            'post_title'  => $title,
            'post_status' => 'publish',
        ]);
        if ($post_id && !is_wp_error($post_id)) {
            foreach ($meta as $k => $v) {
                update_post_meta($post_id, $k, $v);
            }
        }
        return $post_id;
    }

    private static function seed_appointments() {
        if (self::count_type('ap_appointment') > 0) {
            return;
        }
        $items = [
            ['09:00', 'Алексей Морозов', 'BMW X3 · А777МР', 'Плановое ТО', 'М. Соколов', 'В работе', 'blue'],
            ['10:30', 'Елена Волкова', 'Kia Rio · К812РА', 'Диагностика', 'А. Климов', 'Ожидает', 'orange'],
            ['12:00', 'Дмитрий Орлов', 'Audi A6 · Т091ХА', 'Замена колодок', 'М. Соколов', 'Запланирован', 'gray'],
            ['14:30', 'Мария Лебедева', 'Volvo XC60 · О437ВС', 'Ремонт подвески', 'И. Белов', 'Запланирован', 'gray'],
        ];
        foreach ($items as [$time, $client, $car, $service, $master, $status, $status_type]) {
            self::insert_record('ap_appointment', "{$time} — {$client}", [
                '_ap_time'        => $time,
                '_ap_client'      => $client,
                '_ap_car'         => $car,
                '_ap_service'     => $service,
                '_ap_master'      => $master,
                '_ap_status'      => $status,
                '_ap_status_type' => $status_type,
            ]);
        }
    }

    private static function seed_orders() {
        if (self::count_type('ap_order') > 0) {
            return;
        }
        $items = [
            ['ЗН-2481', 'Алексей Морозов', 'BMW X3 · А777МР', 'Плановое ТО', 28400, 'В работе', 'blue', 12900, 15500, 'При выдаче'],
            ['ЗН-2480', 'Елена Волкова', 'Kia Rio · К812РА', 'Диагностика', 3500, 'Согласование', 'orange', 3500, 0, 'Ожидает'],
            ['ЗН-2479', 'Николай Петров', 'Skoda Kodiaq · Е330КК', 'Ремонт двигателя', 74900, 'Ожидает запчасть', 'orange', 45000, 29900, 'Ожидает'],
            ['ЗН-2478', 'Ирина Соколова', 'Toyota Camry · М008АС', 'Замена масла', 9800, 'Готов', 'green', 4400, 5400, 'Оплачено'],
            ['ЗН-2477', 'Антон Жуков', 'Ford Focus · С441РН', 'Диагностика', 2500, 'Архив', 'gray', 2500, 0, 'Оплачено'],
        ];
        foreach ($items as [$num, $client, $car, $service, $amount, $status, $status_type, $srv_cost, $prt_cost, $pay_status]) {
            self::insert_record('ap_order', "{$num} · {$client}", [
                '_ap_order_number'   => $num,
                '_ap_client'         => $client,
                '_ap_car'            => $car,
                '_ap_service'        => $service,
                '_ap_amount'         => $amount,
                '_ap_status'         => $status,
                '_ap_status_type'    => $status_type,
                '_ap_services_cost'  => $srv_cost,
                '_ap_parts_cost'     => $prt_cost,
                '_ap_payment_status' => $pay_status,
                '_ap_notes'          => '',
            ]);
        }
    }

    private static function seed_clients() {
        if (self::count_type('ap_client') > 0) {
            return;
        }
        $items = [
            ['АМ', 'Алексей Морозов', 'Клиент с 2021 года', '+7 999 123-45-67', 'BMW X3 · А777МР', 8, '18 июня 2024'],
            ['ЕВ', 'Елена Волкова', 'Клиент с 2023 года', '+7 916 842-10-04', 'Kia Rio · К812РА', 3, '18 июня 2024'],
            ['НП', 'Николай Петров', 'Клиент с 2020 года', '+7 903 336-71-82', 'Skoda Kodiaq · Е330КК', 12, '17 июня 2024'],
            ['ИС', 'Ирина Соколова', 'Клиент с 2022 года', '+7 985 417-29-11', 'Toyota Camry · М008АС', 6, '17 июня 2024'],
        ];
        foreach ($items as [$initials, $name, $subtitle, $phone, $car, $visits, $last_visit]) {
            self::insert_record('ap_client', $name, [
                '_ap_initials'     => $initials,
                '_ap_subtitle'     => $subtitle,
                '_ap_phone'        => $phone,
                '_ap_car'          => $car,
                '_ap_visits_count' => $visits,
                '_ap_last_visit'   => $last_visit,
            ]);
        }
    }

    private static function seed_vehicles() {
        if (self::count_type('ap_vehicle') > 0) {
            return;
        }
        $items = [
            ['BMW X3 xDrive20d', '2020 · Дизель · 84 200 км', 'А777МР 77', 'Алексей Морозов', '18.06.2024', 8, 'В сервисе', 'blue'],
            ['Kia Rio', '2019 · Бензин · 112 480 км', 'К812РА 799', 'Елена Волкова', '18.06.2024', 3, 'В сервисе', 'blue'],
            ['Skoda Kodiaq', '2021 · Бензин · 56 100 км', 'Е330КК 77', 'Николай Петров', '17.06.2024', 12, 'Ожидает', 'orange'],
            ['Toyota Camry', '2018 · Бензин · 138 700 км', 'М008АС 99', 'Ирина Соколова', '17.06.2024', 6, 'Готов', 'green'],
        ];
        foreach ($items as [$model, $details, $plate, $owner, $last_visit, $repairs, $status, $status_type]) {
            self::insert_record('ap_vehicle', "{$model} ({$plate})", [
                '_ap_model'         => $model,
                '_ap_details'       => $details,
                '_ap_plate'         => $plate,
                '_ap_owner'         => $owner,
                '_ap_last_visit'    => $last_visit,
                '_ap_repairs_count' => $repairs,
                '_ap_status'        => $status,
                '_ap_status_type'   => $status_type,
            ]);
        }
    }

    private static function seed_services() {
        if (self::count_type('ap_service') > 0) {
            return;
        }
        $items = [
            ['Замена моторного масла', 'ТО', 0.7, 2500, 'Активна', 'green'],
            ['Диагностика ходовой', 'Диагностика', 1.0, 3500, 'Активна', 'green'],
            ['Замена тормозных колодок', 'Тормозная система', 1.5, 5900, 'Активна', 'green'],
            ['Ремонт рулевой рейки', 'Рулевое управление', 5.0, 18000, 'Архив', 'gray'],
        ];
        foreach ($items as [$name, $cat, $hours, $price, $status, $status_type]) {
            self::insert_record('ap_service', $name, [
                '_ap_category'    => $cat,
                '_ap_norm_hours'  => $hours,
                '_ap_price'       => $price,
                '_ap_status'      => $status,
                '_ap_status_type' => $status_type,
            ]);
        }
    }

    private static function seed_parts() {
        if (self::count_type('ap_part') > 0) {
            return;
        }
        $items = [
            ['OF-2018', 'Фильтр масляный', 'MANN', 24, 'шт.', 1250, 'В наличии', 'green'],
            ['BP-4471', 'Колодки тормозные передние', 'Brembo', 3, 'компл.', 8900, 'Заканчивается', 'orange'],
            ['OL-5W30-4', 'Масло моторное 5W-30, 4 л', 'Castrol', 18, 'шт.', 5400, 'В наличии', 'green'],
            ['SR-0182', 'Рулевая тяга', 'Lemförder', 0, 'шт.', 4800, 'Нет в наличии', 'red'],
        ];
        foreach ($items as [$article, $name, $brand, $qty, $unit, $price, $status, $status_type]) {
            self::insert_record('ap_part', $name, [
                '_ap_article'     => $article,
                '_ap_brand'       => $brand,
                '_ap_quantity'    => $qty,
                '_ap_unit'        => $unit,
                '_ap_price'       => $price,
                '_ap_status'      => $status,
                '_ap_status_type' => $status_type,
            ]);
        }
    }

    private static function seed_payments() {
        if (self::count_type('ap_payment') > 0) {
            return;
        }
        $items = [
            ['ЗН-2478', 'Ирина Соколова', 4400, 5400, 9800, 'Оплачено', 'green'],
            ['ЗН-2481', 'Алексей Морозов', 12900, 15500, 28400, 'При выдаче', 'blue'],
            ['ЗН-2480', 'Елена Волкова', 3500, 0, 3500, 'Ожидает', 'orange'],
        ];
        foreach ($items as [$order_num, $client, $srv_cost, $prt_cost, $total, $status, $status_type]) {
            self::insert_record('ap_payment', "{$order_num} — {$client}", [
                '_ap_order_number'  => $order_num,
                '_ap_client'        => $client,
                '_ap_services_cost' => $srv_cost,
                '_ap_parts_cost'    => $prt_cost,
                '_ap_total'         => $total,
                '_ap_status'        => $status,
                '_ap_status_type'   => $status_type,
            ]);
        }
    }

    private static function seed_settings() {
        if (get_option('autoprofi_settings') === false) {
            update_option('autoprofi_settings', [
                'companyName'     => 'АвтоПрофи Сервис',
                'phone'           => '+7 (495) 120-45-60',
                'address'         => 'Москва, ул. Автозаводская, 18',
                'scheduleWeekday' => '08:00 — 20:00',
                'scheduleWeekend' => '09:00 — 18:00',
            ]);
        }
    }
}
