<?php
if (!defined('ABSPATH')) {
    exit;
}
$req = new WP_REST_Request('GET', '/autoprofi/v1/clients');
$data = AutoProfi_REST::get_clients($req)->get_data();
$clients = $data['clients'] ?? [];
$total = $data['total'] ?? count($clients);
$page = $data['page'] ?? 1;
$pages = $data['pages'] ?? 1;
?>
<div class="page-header">
    <div>
        <h1>Клиенты</h1>
        <p data-subtitle><?php echo esc_html((string) $total); ?> клиентов в базе</p>
    </div>
    <button type="button" class="button button-primary" data-open-modal="modal-client">
        <?php echo autoprofi_icon('plus', 15); ?>
        Новый клиент
    </button>
</div>

<div class="card" data-list-section="clients">
    <div class="toolbar">
        <div class="search">
            <?php echo autoprofi_icon('search', 16); ?>
            <input type="text" placeholder="Имя, телефон или госномер" data-search-input>
        </div>
    </div>
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th></th>
                    <th>Клиент</th>
                    <th>Телефон</th>
                    <th>Автомобиль</th>
                    <th>История</th>
                    <th>Лояльность</th>
                    <th>Последний визит</th>
                    <th></th>
                </tr>
            </thead>
            <tbody data-table-body>
                <?php if (empty($clients)) : ?>
                    <tr><td colspan="8" class="empty-state">Клиенты не найдены</td></tr>
                <?php else : ?>
                    <?php foreach ($clients as $c) : ?>
                        <tr>
                            <td><span class="avatar small"><?php echo esc_html($c['initials']); ?></span></td>
                            <td>
                                <div class="two-line">
                                    <b><?php echo esc_html($c['name']); ?></b>
                                    <span><?php echo esc_html($c['subtitle']); ?></span>
                                </div>
                            </td>
                            <td><?php echo esc_html($c['phone']); ?></td>
                            <td><?php echo esc_html($c['car'] ?: '—'); ?></td>
                            <td><?php echo esc_html((string) $c['visitsCount']); ?> визитов</td>
                            <td>
                                <?php if (!empty($c['loyaltyTier'])) :
                                    $l_label = $c['loyaltyDiscount'] > 0
                                        ? "{$c['loyaltyTier']} (-{$c['loyaltyDiscount']}%)"
                                        : $c['loyaltyTier'];
                                    echo autoprofi_status_badge($l_label, $c['loyaltyBadgeType'] ?? 'gray');
                                else : ?>
                                    —
                                <?php endif; ?>
                            </td>
                            <td><?php echo esc_html($c['lastVisit']); ?></td>
                            <td><?php echo autoprofi_icon('more'); ?></td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
    <div class="pagination" data-pagination>
        <span data-pagination-info>Показано <?php echo esc_html((string) count($clients)); ?> из <?php echo esc_html((string) $total); ?> (стр. <?php echo esc_html((string) $page); ?> из <?php echo esc_html((string) $pages); ?>)</span>
        <div>
            <button type="button" class="button button-secondary" data-page-prev <?php echo $page <= 1 ? 'disabled' : ''; ?>>Назад</button>
            <button type="button" class="button button-secondary" data-page-next <?php echo $page >= $pages ? 'disabled' : ''; ?>>Далее</button>
        </div>
    </div>
</div>

<div class="modal-overlay" id="modal-client" hidden role="dialog" aria-modal="true" aria-labelledby="modal-client-title">
    <div class="modal-dialog">
        <div class="modal-header">
            <h3 id="modal-client-title">Добавить нового клиента</h3>
            <button type="button" class="button button-ghost" data-close-modal aria-label="Закрыть">✕</button>
        </div>
        <form class="modal-form" data-entity="clients">
            <div class="alert-banner error" hidden></div>
            <div class="form-field">
                <label class="form-field-label">ФИО клиента</label>
                <input type="text" name="name" required class="form-input" placeholder="Константин Васильев">
            </div>
            <div class="form-field">
                <label class="form-field-label">Телефон</label>
                <input type="text" name="phone" required class="form-input" placeholder="+7 999 000-00-00">
            </div>
            <div class="form-field">
                <label class="form-field-label">Автомобиль</label>
                <input type="text" name="car" class="form-input" placeholder="Audi Q7 · М123ММ">
            </div>
            <input type="hidden" name="subtitle" value="Новый клиент">
            <div class="modal-actions">
                <button type="button" class="button button-secondary" data-close-modal>Отмена</button>
                <button type="submit" class="button button-primary">Добавить клиента</button>
            </div>
        </form>
    </div>
</div>
