<?php
if (!defined('ABSPATH')) {
    exit;
}
$settings = AutoProfi_REST::get_settings()->get_data();
?>
<div class="page-header">
    <div>
        <h1>Настройки</h1>
        <p>Управление сервисом и сотрудниками</p>
    </div>
    <button type="button" class="button button-primary" id="ap-save-settings-btn">
        Сохранить
    </button>
</div>

<div class="alert-banner success" id="ap-settings-success" hidden></div>
<div class="alert-banner error" id="ap-settings-error" hidden></div>

<div class="settings-grid" id="ap-settings-form">
    <div class="card">
        <div class="card-header">
            <div>
                <h2>Информация о сервисе</h2>
                <p>Основные данные компании</p>
            </div>
        </div>
        <div class="form-grid">
            <label>
                <span>Название</span>
                <input name="companyName" value="<?php echo esc_attr($settings['companyName']); ?>">
            </label>
            <label>
                <span>Телефон</span>
                <input name="phone" value="<?php echo esc_attr($settings['phone']); ?>">
            </label>
            <label class="wide">
                <span>Адрес</span>
                <input name="address" value="<?php echo esc_attr($settings['address']); ?>">
            </label>
        </div>
    </div>

    <div class="card">
        <div class="card-header">
            <div>
                <h2>Рабочее время</h2>
                <p>График приёма клиентов</p>
            </div>
        </div>
        <div class="form-grid">
            <label class="wide">
                <span>Понедельник — пятница</span>
                <input name="scheduleWeekday" value="<?php echo esc_attr($settings['scheduleWeekday']); ?>">
            </label>
            <label class="wide">
                <span>Суббота — воскресенье</span>
                <input name="scheduleWeekend" value="<?php echo esc_attr($settings['scheduleWeekend']); ?>">
            </label>
        </div>
    </div>
</div>
