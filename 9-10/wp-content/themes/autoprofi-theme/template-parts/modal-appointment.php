<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<div class="modal-overlay" id="modal-appointment" hidden role="dialog" aria-modal="true" aria-labelledby="modal-appointment-title">
    <div class="modal-dialog">
        <div class="modal-header">
            <h3 id="modal-appointment-title">Новая запись на обслуживание</h3>
            <button type="button" class="button button-ghost" data-close-modal aria-label="Закрыть">✕</button>
        </div>
        <form class="modal-form" data-entity="appointments">
            <div class="alert-banner error" hidden></div>
            <div class="form-field">
                <label class="form-field-label">Время</label>
                <input type="text" name="time" required class="form-input" value="15:00" placeholder="10:00">
            </div>
            <div class="form-field">
                <label class="form-field-label">Клиент (ФИО)</label>
                <input type="text" name="client" required class="form-input" placeholder="Иван Иванов">
            </div>
            <div class="form-field">
                <label class="form-field-label">Автомобиль</label>
                <input type="text" name="car" required class="form-input" placeholder="BMW X5 · А001АА">
            </div>
            <div class="form-field">
                <label class="form-field-label">Услуга</label>
                <input type="text" name="service" required class="form-input" placeholder="Замена масла">
            </div>
            <div class="form-field">
                <label class="form-field-label">Мастер</label>
                <input type="text" name="master" required class="form-input" value="М. Соколов" placeholder="М. Соколов">
            </div>
            <div class="modal-actions">
                <button type="button" class="button button-secondary" data-close-modal>Отмена</button>
                <button type="submit" class="button button-primary">Создать запись</button>
            </div>
        </form>
    </div>
</div>
