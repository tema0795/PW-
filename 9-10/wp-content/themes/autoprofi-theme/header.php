<?php
if (!defined('ABSPATH')) {
    exit;
}
require_once get_template_directory() . '/template-parts/icons.php';

$current_slug = is_front_page() ? '' : (string) get_post_field('post_name', get_queried_object_id());
$nav_items = autoprofi_nav_items();
$quick_search_val = isset($_GET['search']) ? sanitize_text_field(wp_unslash($_GET['search'])) : '';
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<div class="app-shell">
    <aside class="sidebar" id="ap-sidebar">
        <div class="brand">
            <span class="brand-mark">
                <?php echo autoprofi_icon('car', 21); ?>
            </span>
            <div>
                <b>АВТОПРОФИ</b>
                <span>управление сервисом · CMS</span>
            </div>
        </div>

        <nav>
            <?php foreach ($nav_items as $item) :
                $is_active = ($item['slug'] === '' && is_front_page()) || ($item['slug'] !== '' && $current_slug === $item['slug']);
                ?>
                <a href="<?php echo esc_url($item['url']); ?>" class="nav-item<?php echo $is_active ? ' active' : ''; ?>">
                    <?php echo autoprofi_icon($item['icon']); ?>
                    <span><?php echo esc_html($item['label']); ?></span>
                    <?php if (isset($item['badge'])) : ?>
                        <em><?php echo esc_html((string) $item['badge']); ?></em>
                    <?php endif; ?>
                </a>
            <?php endforeach; ?>
        </nav>

        <div class="sidebar-footer">
            <div class="user">
                <span class="avatar">АК</span>
                <div>
                    <b>Александр К.</b>
                    <span>Администратор</span>
                </div>
                <?php echo autoprofi_icon('more'); ?>
            </div>
            <a href="<?php echo esc_url(admin_url('admin.php?page=autoprofi-dashboard')); ?>" class="sidebar-admin-link">
                Панель WordPress Admin
            </a>
        </div>
    </aside>

    <button type="button" class="overlay" id="ap-mobile-overlay" hidden aria-label="Закрыть меню"></button>

    <main>
        <header class="topbar">
            <button type="button" class="mobile-menu" id="ap-mobile-menu-btn" aria-label="Открыть меню">
                <span></span>
                <span></span>
                <span></span>
            </button>

            <form class="top-search" id="ap-quick-search-form" action="<?php echo esc_url(home_url('/orders/')); ?>" method="get">
                <div class="search">
                    <?php echo autoprofi_icon('search', 16); ?>
                    <input type="text" name="search" id="ap-quick-search-input" placeholder="Быстрый поиск по заказам" value="<?php echo esc_attr($quick_search_val); ?>">
                </div>
                <kbd>⌘ K</kbd>
            </form>

            <div class="top-actions">
                <a href="<?php echo esc_url(home_url('/')); ?>" class="icon-button" aria-label="Уведомления">
                    <?php echo autoprofi_icon('bell'); ?>
                    <span class="notification"></span>
                </a>
                <span class="top-date"><?php echo esc_html(autoprofi_today_ru()); ?></span>
            </div>
        </header>

        <div class="content">
