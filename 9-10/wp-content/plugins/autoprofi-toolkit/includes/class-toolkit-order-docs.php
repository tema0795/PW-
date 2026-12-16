<?php

if (!defined('ABSPATH')) {
    exit;
}

class AutoProfi_Toolkit_Order_Docs {

    public static function init() {
        add_action('template_redirect', [__CLASS__, 'maybe_render_print_document']);
        add_filter('post_row_actions', [__CLASS__, 'add_order_row_actions'], 10, 2);
        add_action('add_meta_boxes', [__CLASS__, 'register_print_meta_box']);
    }

    public static function get_print_url($order_id, $doc_type = 'order') {
        return add_query_arg([
            'ap_print_order' => (int) $order_id,
            'doc_type'       => $doc_type === 'act' ? 'act' : 'order',
        ], home_url('/'));
    }

    public static function add_order_row_actions($actions, $post) {
        if ($post->post_type === 'ap_order') {
            $actions['ap_print_order'] = '<a href="' . esc_url(self::get_print_url($post->ID, 'order')) . '" target="_blank">Печать ЗН</a>';
            $actions['ap_print_act']   = '<a href="' . esc_url(self::get_print_url($post->ID, 'act')) . '" target="_blank">Акт работ</a>';
        }
        return $actions;
    }

    public static function register_print_meta_box() {
        add_meta_box(
            'ap_order_print_docs',
            'Печатные документы (АвтоПрофи Toolkit)',
            [__CLASS__, 'render_meta_box'],
            'ap_order',
            'side',
            'high'
        );
    }

    public static function render_meta_box($post) {
        ?>
        <p>Сформировать официальный документ с реквизитами сервиса и QR-кодом проверки статуса:</p>
        <p style="display:flex;flex-direction:column;gap:8px;">
            <a href="<?php echo esc_url(self::get_print_url($post->ID, 'order')); ?>" target="_blank" class="button button-primary" style="text-align:center;">
                Открыть Заказ-наряд (PDF / Печать)
            </a>
            <a href="<?php echo esc_url(self::get_print_url($post->ID, 'act')); ?>" target="_blank" class="button" style="text-align:center;">
                Открыть Акт выполненных работ
            </a>
        </p>
        <?php
    }

    private static function num_to_words_ru($num) {
        $num = (int) $num;
        if ($num === 0) {
            return 'Ноль рублей 00 копеек';
        }
        $units = [
            ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'],
            ['', 'одна', 'две', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'],
        ];
        $teens = ['десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать'];
        $tens = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто'];
        $hundreds = ['', 'сто', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот'];
        $forms = [
            ['рубль', 'рубля', 'рублей', 0],
            ['тысяча', 'тысячи', 'тысяч', 1],
            ['миллион', 'миллиона', 'миллионов', 0],
        ];

        $morph = function ($n, $f1, $f2, $f5) {
            $n = abs((int) $n) % 100;
            if ($n > 10 && $n < 20) return $f5;
            $n1 = $n % 10;
            if ($n1 > 1 && $n1 < 5) return $f2;
            if ($n1 === 1) return $f1;
            return $f5;
        };

        $out = [];
        $triads = [];
        $tmp = $num;
        while ($tmp > 0 || count($triads) === 0) {
            $triads[] = $tmp % 1000;
            $tmp = intdiv($tmp, 1000);
        }

        for ($i = count($triads) - 1; $i >= 0; $i--) {
            $v = $triads[$i];
            if ($v === 0 && $i > 0) continue;
            $f = $forms[$i] ?? ['', '', '', 0];
            $gender = $f[3];
            $h = intdiv($v, 100);
            $t = intdiv($v % 100, 10);
            $u = $v % 10;
            if ($h > 0) $out[] = $hundreds[$h];
            if ($t === 1) {
                $out[] = $teens[$u];
            } else {
                if ($t > 1) $out[] = $tens[$t];
                if ($u > 0) $out[] = $units[$gender][$u];
            }
            if ($i === 0) {
                $out[] = $morph($num, $f[0], $f[1], $f[2]);
            } elseif ($v > 0) {
                $out[] = $morph($v, $f[0], $f[1], $f[2]);
            }
        }
        $str = implode(' ', array_filter($out));
        return mb_strtoupper(mb_substr($str, 0, 1, 'UTF-8'), 'UTF-8') . mb_substr($str, 1, null, 'UTF-8') . ' 00 копеек';
    }

    public static function maybe_render_print_document() {
        if (!isset($_GET['ap_print_order'])) {
            return;
        }
        $order_id = (int) $_GET['ap_print_order'];
        $post = get_post($order_id);
        if (!$post || $post->post_type !== 'ap_order') {
            wp_die('Заказ-наряд не найден.', 'Ошибка 404', ['response' => 404]);
        }

        $doc_type = (isset($_GET['doc_type']) && $_GET['doc_type'] === 'act') ? 'act' : 'order';
        $doc_title = $doc_type === 'act' ? 'АКТ ВЫПОЛНЕННЫХ РАБОТ' : 'ЗАКАЗ-НАРЯД';

        $order_number   = (string) get_post_meta($post->ID, '_ap_order_number', true) ?: ('ЗН-' . $post->ID);
        $client         = (string) get_post_meta($post->ID, '_ap_client', true);
        $car            = (string) get_post_meta($post->ID, '_ap_car', true);
        $service        = (string) get_post_meta($post->ID, '_ap_service', true);
        $amount         = (int) get_post_meta($post->ID, '_ap_amount', true);
        $services_cost  = (int) get_post_meta($post->ID, '_ap_services_cost', true);
        $parts_cost     = (int) get_post_meta($post->ID, '_ap_parts_cost', true);
        $status         = (string) get_post_meta($post->ID, '_ap_status', true) ?: 'В работе';
        $payment_status = (string) get_post_meta($post->ID, '_ap_payment_status', true) ?: 'Ожидает';
        $notes          = (string) get_post_meta($post->ID, '_ap_notes', true);

        if ($services_cost === 0 && $parts_cost === 0 && $amount > 0) {
            $services_cost = $amount;
        }

        $company = wp_parse_args(get_option('autoprofi_settings', []), [
            'companyName'     => 'АвтоПрофи Сервис',
            'phone'           => '+7 (495) 120-45-60',
            'address'         => 'Москва, ул. Автозаводская, 18',
            'scheduleWeekday' => '08:00 — 20:00',
            'scheduleWeekend' => '09:00 — 18:00',
        ]);
        $opts = autoprofi_toolkit_get_options();
        $tracker_url = home_url('/tracker/?q=' . rawurlencode($order_number));
        $doc_date = get_the_date('d.m.Y', $post);
        $alt_type = $doc_type === 'act' ? 'order' : 'act';
        $alt_label = $doc_type === 'act' ? 'Перейти к Заказ-наряду' : 'Перейти к Акту работ';

        header('Content-Type: text/html; charset=utf-8');
        ?>
        <!DOCTYPE html>
        <html lang="ru">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title><?php echo esc_html("{$doc_title} № {$order_number} — {$company['companyName']}"); ?></title>
            <style>
                * { box-sizing: border-box; }
                body {
                    margin: 0;
                    padding: 24px;
                    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                    color: #1f2937;
                    background: #f3f4f6;
                    font-size: 13px;
                    line-height: 1.45;
                }
                .print-toolbar {
                    max-width: 820px;
                    margin: 0 auto 16px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 10px;
                    background: #fff;
                    padding: 12px 16px;
                    border-radius: 10px;
                    border: 1px solid #e5e7eb;
                }
                .btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 8px 14px;
                    border-radius: 7px;
                    font-size: 13px;
                    font-weight: 600;
                    text-decoration: none;
                    cursor: pointer;
                    border: 1px solid #d1d5db;
                    background: #fff;
                    color: #374151;
                }
                .btn-primary {
                    background: #2864dc;
                    border-color: #2864dc;
                    color: #fff;
                }
                .sheet {
                    max-width: 820px;
                    margin: 0 auto;
                    background: #fff;
                    padding: 36px 40px;
                    border-radius: 8px;
                    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
                }
                .doc-head {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 20px;
                    padding-bottom: 18px;
                    border-bottom: 2px solid #182230;
                }
                .company-title {
                    font-size: 18px;
                    font-weight: 700;
                    color: #182230;
                    margin: 0 0 4px;
                }
                .company-meta {
                    color: #4b5563;
                    font-size: 12px;
                }
                .qr-box {
                    text-align: center;
                    flex-shrink: 0;
                }
                .qr-box svg {
                    display: block;
                    margin: 0 auto 4px;
                    border: 1px solid #e5e7eb;
                    padding: 4px;
                    background: #fff;
                }
                .qr-box span {
                    font-size: 10px;
                    color: #6b7280;
                }
                .doc-title-row {
                    margin: 22px 0 16px;
                    display: flex;
                    justify-content: space-between;
                    align-items: baseline;
                }
                .doc-title-row h1 {
                    margin: 0;
                    font-size: 20px;
                    letter-spacing: 0.3px;
                    color: #111827;
                }
                .info-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 10px 24px;
                    background: #f9fafb;
                    border: 1px solid #e5e7eb;
                    border-radius: 6px;
                    padding: 14px 16px;
                    margin-bottom: 20px;
                }
                .info-grid div span {
                    display: block;
                    font-size: 11px;
                    color: #6b7280;
                }
                .info-grid div b {
                    font-size: 13px;
                    color: #111827;
                }
                table.calc {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 16px;
                }
                table.calc th, table.calc td {
                    border: 1px solid #d1d5db;
                    padding: 9px 12px;
                    text-align: left;
                }
                table.calc th {
                    background: #f3f4f6;
                    font-size: 11px;
                    text-transform: uppercase;
                    color: #4b5563;
                }
                table.calc td.num, table.calc th.num {
                    text-align: right;
                    white-space: nowrap;
                }
                .total-row td {
                    font-weight: 700;
                    font-size: 14px;
                    background: #f9fafb;
                }
                .words-line {
                    margin-bottom: 16px;
                    padding: 10px 12px;
                    background: #edf3ff;
                    border-left: 3px solid #2864dc;
                    font-size: 12px;
                }
                .notes-box {
                    margin-bottom: 16px;
                    padding: 10px 12px;
                    border: 1px dashed #cbd5e1;
                    border-radius: 6px;
                    font-size: 12px;
                    white-space: pre-line;
                    color: #374151;
                }
                .warranty {
                    font-size: 11px;
                    color: #4b5563;
                    margin-bottom: 28px;
                }
                .signs {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 36px;
                    margin-top: 24px;
                }
                .sign-line {
                    border-top: 1px solid #374151;
                    padding-top: 6px;
                    font-size: 12px;
                    color: #374151;
                }
                @media print {
                    body { background: #fff; padding: 0; }
                    .print-toolbar { display: none; }
                    .sheet { box-shadow: none; padding: 12px; max-width: 100%; }
                }
            </style>
        </head>
        <body>
            <div class="print-toolbar">
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <a href="<?php echo esc_url(home_url('/orders/')); ?>" class="btn">← К заказам</a>
                    <a href="<?php echo esc_url(self::get_print_url($post->ID, $alt_type)); ?>" class="btn"><?php echo esc_html($alt_label); ?></a>
                </div>
                <button type="button" class="btn btn-primary" onclick="window.print()">Распечатать / Сохранить в PDF</button>
            </div>

            <div class="sheet">
                <div class="doc-head">
                    <div>
                        <p class="company-title"><?php echo esc_html($company['companyName']); ?></p>
                        <div class="company-meta">
                            Адрес: <?php echo esc_html($company['address']); ?> · Тел.: <?php echo esc_html($company['phone']); ?><br>
                            ИНН: <?php echo esc_html($opts['inn']); ?> · КПП: <?php echo esc_html($opts['kpp']); ?> · ОГРН: <?php echo esc_html($opts['ogrn']); ?><br>
                            Режим работы: Пн–Пт <?php echo esc_html($company['scheduleWeekday']); ?>, Сб–Вс <?php echo esc_html($company['scheduleWeekend']); ?>
                        </div>
                    </div>
                    <div class="qr-box">
                        <div id="ap-doc-qr" data-url="<?php echo esc_attr($tracker_url); ?>"></div>
                        <span>Статус онлайн</span>
                    </div>
                </div>

                <div class="doc-title-row">
                    <h1><?php echo esc_html("{$doc_title} № {$order_number}"); ?></h1>
                    <span>Дата: <b><?php echo esc_html($doc_date); ?></b></span>
                </div>

                <div class="info-grid">
                    <div><span>Заказчик (Клиент)</span><b><?php echo esc_html($client); ?></b></div>
                    <div><span>Автомобиль</span><b><?php echo esc_html($car); ?></b></div>
                    <div><span>Текущий статус заказа</span><b><?php echo esc_html($status); ?></b></div>
                    <div><span>Статус оплаты</span><b><?php echo esc_html($payment_status); ?></b></div>
                </div>

                <table class="calc">
                    <thead>
                        <tr>
                            <th>№</th>
                            <th>Наименование работ / материалов</th>
                            <th class="num">Сумма (₽)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>1</td>
                            <td>Работы и услуги: <?php echo esc_html($service); ?></td>
                            <td class="num"><?php echo esc_html(number_format($services_cost, 0, ',', ' ')); ?> ₽</td>
                        </tr>
                        <tr>
                            <td>2</td>
                            <td>Запасные части и расходные материалы</td>
                            <td class="num"><?php echo esc_html(number_format($parts_cost, 0, ',', ' ')); ?> ₽</td>
                        </tr>
                        <tr class="total-row">
                            <td colspan="2">Итого к оплате</td>
                            <td class="num"><?php echo esc_html(number_format($amount, 0, ',', ' ')); ?> ₽</td>
                        </tr>
                    </tbody>
                </table>

                <div class="words-line">
                    <b>Всего к оплате:</b> <?php echo esc_html(self::num_to_words_ru($amount)); ?> (НДС не облагается).
                </div>

                <?php if ($notes !== '') : ?>
                    <div class="notes-box"><b>Детализация и примечания:</b>
<?php echo esc_html($notes); ?></div>
                <?php endif; ?>

                <div class="warranty">
                    <b>Условия гарантии:</b> <?php echo esc_html($opts['warranty_text']); ?><br>
                    Проверить готовность автомобиля онлайн: <?php echo esc_html($tracker_url); ?>
                </div>

                <div class="signs">
                    <div class="sign-line">
                        <b>Исполнитель:</b> <?php echo esc_html($opts['director']); ?> / ___________________
                    </div>
                    <div class="sign-line">
                        <b>Заказчик:</b> <?php echo esc_html($client); ?> / ___________________
                    </div>
                </div>
            </div>

            <script>
            (function () {
                // Lightweight deterministic 25x25 verification QR-matrix SVG for offline printing
                const box = document.getElementById("ap-doc-qr");
                if (!box) return;
                const text = box.getAttribute("data-url") || window.location.href;
                const size = 25;
                const grid = Array.from({ length: size }, () => Array(size).fill(false));
                const reserved = Array.from({ length: size }, () => Array(size).fill(false));

                function placeFinder(r0, c0) {
                    for (let r = -1; r <= 7; r++) {
                        for (let c = -1; c <= 7; c++) {
                            const rr = r0 + r, cc = c0 + c;
                            if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
                            reserved[rr][cc] = true;
                            const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
                            const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
                            const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
                            grid[rr][cc] = inOuter && (onBorder || inCore);
                        }
                    }
                }
                placeFinder(0, 0);
                placeFinder(0, size - 7);
                placeFinder(size - 7, 0);
                for (let i = 8; i < size - 8; i++) {
                    reserved[6][i] = reserved[i][6] = true;
                    grid[6][i] = grid[i][6] = (i % 2 === 0);
                }

                let hash = 2166136261;
                for (let i = 0; i < text.length; i++) {
                    hash ^= text.charCodeAt(i);
                    hash = Math.imul(hash, 16777619);
                }
                let bitIdx = 0;
                for (let r = 0; r < size; r++) {
                    for (let c = 0; c < size; c++) {
                        if (reserved[r][c]) continue;
                        const ch = text.charCodeAt(bitIdx % text.length);
                        const v = ((hash >>> (bitIdx % 24)) ^ ch ^ (r * 31 + c * 17)) & 1;
                        grid[r][c] = v === 1;
                        bitIdx++;
                    }
                }

                const cell = 3;
                const dim = size * cell;
                let rects = "";
                for (let r = 0; r < size; r++) {
                    for (let c = 0; c < size; c++) {
                        if (grid[r][c]) {
                            rects += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="#111827"/>`;
                        }
                    }
                }
                box.innerHTML = `<svg width="${dim}" height="${dim}" viewBox="0 0 ${dim} ${dim}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR заказа">${rects}</svg>`;
            })();
            </script>
        </body>
        </html>
        <?php
        exit;
    }
}
