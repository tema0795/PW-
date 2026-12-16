<?php

if (!defined('ABSPATH')) {
    exit;
}

function autoprofi_icon($name, $size = 18) {
    $paths = [
        'home' => '<path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9" /><path d="M9 20v-6h6v6" />',
        'calendar' => '<rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" />',
        'users' => '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />',
        'car' => '<path d="m5 17-2-1v-5l2-1 2-4h10l2 4 2 1v5l-2 1" /><path d="M5 17h14M7 17v2M17 17v2M6 12h.01M18 12h.01M7 10h10" />',
        'orders' => '<path d="M6 3h12v18H6z" /><path d="M9 7h6M9 11h6M9 15h4" />',
        'work' => '<path d="M14.7 6.3a4 4 0 0 0-5-5l2.1 2.1-8.4 8.4a2 2 0 1 0 2.8 2.8l8.4-8.4Z" /><path d="m13 12 8 8M17 16l-2 2" />',
        'parts' => '<path d="m12 2 8.66 5v10L12 22l-8.66-5V7Z" /><path d="m3.3 7 8.7 5 8.7-5M12 22V12" />',
        'payment' => '<rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h2" />',
        'reports' => '<path d="M4 19V9M10 19V5M16 19v-7M22 19V2" /><path d="M2 19h22" />',
        'settings' => '<circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21h-4v-.09A1.7 1.7 0 0 0 8.6 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H3v-4h.09A1.7 1.7 0 0 0 4.6 8.6a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V3h4v.09A1.7 1.7 0 0 0 15.4 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9c.15.36.36.7.6 1 .29.32.68.5 1.1.5h.1v4h-.1c-.42 0-.81.18-1.1.5-.24.3-.45.64-.6 1Z" />',
        'search' => '<circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" />',
        'plus' => '<path d="M12 5v14M5 12h14" />',
        'bell' => '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />',
        'arrow' => '<path d="M5 12h14M13 6l6 6-6 6" />',
        'more' => '<circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" />',
        'clock' => '<circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />',
        'check' => '<path d="m5 12 4 4L19 6" />',
    ];
    $inner = $paths[$name] ?? $paths['home'];
    $s = (int) $size;
    return '<svg width="' . $s . '" height="' . $s . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $inner . '</svg>';
}

function autoprofi_status_badge($label, $type = 'blue') {
    $allowed = ['green', 'blue', 'orange', 'red', 'gray'];
    $t = in_array($type, $allowed, true) ? $type : 'blue';
    return '<span class="status status-' . esc_attr($t) . '"><span class="status-dot"></span>' . esc_html($label) . '</span>';
}
