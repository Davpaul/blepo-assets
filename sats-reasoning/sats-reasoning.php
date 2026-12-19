<?php
/**
 * Plugin Name: SATs Reasoning Practice
 * Description: Daily Year 6 maths reasoning practice for one learner. Adaptive questions, estimation, spot-the-facts warm-up, ntfy reminders and a parent dashboard. Use the shortcode [sats_reasoning].
 * Version: 1.5.25
 * Requires at least: 5.8
 * Requires PHP: 7.4
 * License: GPL-2.0-or-later
 * Text Domain: sats-reasoning
 */

if (!defined('ABSPATH')) {
    exit;
}

define('SRP_VER', '1.5.25');
define('SRP_DB_VER', '2');
define('SRP_DIR', plugin_dir_path(__FILE__));
define('SRP_URL', plugin_dir_url(__FILE__));

/* ------------------------------------------------------------------ install */

register_activation_hook(__FILE__, 'srp_install');
register_deactivation_hook(__FILE__, function () {
    wp_clear_scheduled_hook('srp_tick');
});
add_action('plugins_loaded', function () {
    if (get_option('srp_db_ver') !== SRP_DB_VER) {
        srp_install();
    }
});

/* Tables are created or extended with dbDelta, which never drops data. New
 * features add columns or rows; nothing here resets what has been learned. */
function srp_install() {
    global $wpdb;
    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    $c = $wpdb->get_charset_collate();
    dbDelta("CREATE TABLE {$wpdb->prefix}srp_attempts (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        user_id bigint(20) unsigned NOT NULL,
        created datetime NOT NULL,
        tid varchar(64) NOT NULL,
        topic varchar(64) NOT NULL DEFAULT '',
        stage tinyint(3) NOT NULL DEFAULT 1,
        seed bigint(20) NOT NULL DEFAULT 0,
        correct tinyint(1) NOT NULL DEFAULT 0,
        in_time tinyint(1) NOT NULL DEFAULT 0,
        hinted tinyint(1) NOT NULL DEFAULT 0,
        conf tinyint(1) NOT NULL DEFAULT 0,
        secs float NOT NULL DEFAULT 0,
        limit_secs int(11) NOT NULL DEFAULT 0,
        given varchar(255) NOT NULL DEFAULT '',
        expected varchar(255) NOT NULL DEFAULT '',
        working text NULL,
        PRIMARY KEY  (id),
        KEY user_time (user_id,created),
        KEY user_tid (user_id,tid)
    ) $c;");
    dbDelta("CREATE TABLE {$wpdb->prefix}srp_mastery (
        user_id bigint(20) unsigned NOT NULL,
        tid varchar(64) NOT NULL,
        data longtext NOT NULL,
        updated datetime NOT NULL,
        PRIMARY KEY  (user_id,tid)
    ) $c;");
    if (get_option('srp_settings') === false) {
        add_option('srp_settings', srp_defaults());
    }
    update_option('srp_db_ver', SRP_DB_VER);
    srp_schedule();
}

/* ----------------------------------------------------------------- settings */

function srp_defaults() {
    return array(
        'learner_id'   => 0,
        'session_len'  => 10,
        'daily_goal'   => 20,
        'time_factor'  => 1.0,
        'strict_stage' => 4,
        'arith'        => 'auto',
        'unlock_all'   => false,
        'disabled'     => array(),
        'spot_warmup'  => true,
        'grad_gate'    => true,
        'spot_every'   => 1,
        'review_rate'  => 0.15,
        'long_login'   => true,
        'money_on'     => true,
        'help_after'   => 4,
        'pin_hash'     => '',
        'money_per'    => 1,
        'money_cap'    => 30,
        'money_levelup' => 50,
        'app_url'      => '',
        'ntfy_on'      => false,
        'ntfy_server'  => 'https://ntfy.sh',
        'ntfy_topic'   => '',
        'ntfy_token'   => '',
        'ntfy_time'    => '18:30',
        'ntfy_until'   => '21:30',
        'ntfy_repeat'  => 30,
    );
}

function srp_settings() {
    $s = get_option('srp_settings', array());
    /* 1.5.3: the stock goal of 10 was too slow to reach the tests in May, so a stored 10 moves to 20 once (a grown-up can set any value afterwards) */
    if (is_array($s) && !get_option('srp_goal20') && isset($s['daily_goal']) && (int) $s['daily_goal'] === 10) {
        $s['daily_goal'] = 20; update_option('srp_settings', $s);
    }
    if (!get_option('srp_goal20')) { update_option('srp_goal20', 1); }
    return array_merge(srp_defaults(), is_array($s) ? $s : array());
}

function srp_clean_settings($in) {
    $d = srp_defaults();
    $o = srp_settings();
    $time = function ($v, $fallback) {
        return (is_string($v) && preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $v)) ? $v : $fallback;
    };
    $clean = array(
        'learner_id'   => isset($in['learner_id']) ? absint($in['learner_id']) : $o['learner_id'],
        'session_len'  => isset($in['session_len']) ? min(30, max(3, absint($in['session_len']))) : $o['session_len'],
        'daily_goal'   => isset($in['daily_goal']) ? min(60, max(1, absint($in['daily_goal']))) : $o['daily_goal'],
        'time_factor'  => isset($in['time_factor']) ? min(3.0, max(0.5, (float) $in['time_factor'])) : $o['time_factor'],
        'strict_stage' => isset($in['strict_stage']) ? min(6, max(1, absint($in['strict_stage']))) : $o['strict_stage'],
        'arith'        => (isset($in['arith']) && in_array($in['arith'], array('auto', 'on', 'off'), true)) ? $in['arith'] : $o['arith'],
        'unlock_all'   => isset($in['unlock_all']) ? (bool) $in['unlock_all'] : $o['unlock_all'],
        'disabled'     => isset($in['disabled']) && is_array($in['disabled']) ? array_values(array_filter(array_map('sanitize_key', $in['disabled']))) : $o['disabled'],
        'spot_warmup'  => isset($in['spot_warmup']) ? (bool) $in['spot_warmup'] : $o['spot_warmup'],
        'grad_gate'    => isset($in['grad_gate']) ? (bool) $in['grad_gate'] : $o['grad_gate'],
        'spot_every'   => isset($in['spot_every']) ? min(10, max(1, absint($in['spot_every']))) : $o['spot_every'],
        'review_rate'  => isset($in['review_rate']) ? min(0.6, max(0, (float) $in['review_rate'])) : $o['review_rate'],
        'long_login'   => isset($in['long_login']) ? (bool) $in['long_login'] : $o['long_login'],
        'money_on'     => isset($in['money_on']) ? (bool) $in['money_on'] : $o['money_on'],
        'help_after'   => isset($in['help_after']) ? min(12, max(2, absint($in['help_after']))) : $o['help_after'],
        'pin_hash'     => (isset($in['grownup_pin']) && is_string($in['grownup_pin']) && $in['grownup_pin'] !== '') ? wp_hash_password($in['grownup_pin']) : ((isset($in['clear_pin']) && $in['clear_pin']) ? '' : $o['pin_hash']),
        'money_per'    => isset($in['money_per']) ? min(100, max(0, absint($in['money_per']))) : $o['money_per'],
        'money_cap'    => isset($in['money_cap']) ? min(2000, max(0, absint($in['money_cap']))) : $o['money_cap'],
        'money_levelup' => isset($in['money_levelup']) ? min(2000, max(0, absint($in['money_levelup']))) : $o['money_levelup'],
        'app_url'      => isset($in['app_url']) ? esc_url_raw($in['app_url']) : $o['app_url'],
        'ntfy_on'      => isset($in['ntfy_on']) ? (bool) $in['ntfy_on'] : $o['ntfy_on'],
        'ntfy_server'  => isset($in['ntfy_server']) ? esc_url_raw(untrailingslashit($in['ntfy_server'])) : $o['ntfy_server'],
        'ntfy_topic'   => isset($in['ntfy_topic']) ? preg_replace('/[^A-Za-z0-9_\-]/', '', (string) $in['ntfy_topic']) : $o['ntfy_topic'],
        'ntfy_token'   => isset($in['ntfy_token']) ? sanitize_text_field($in['ntfy_token']) : $o['ntfy_token'],
        'ntfy_time'    => isset($in['ntfy_time']) ? $time($in['ntfy_time'], $o['ntfy_time']) : $o['ntfy_time'],
        'ntfy_until'   => isset($in['ntfy_until']) ? $time($in['ntfy_until'], $o['ntfy_until']) : $o['ntfy_until'],
        'ntfy_repeat'  => isset($in['ntfy_repeat']) ? min(240, max(5, absint($in['ntfy_repeat']))) : $o['ntfy_repeat'],
    );
    return array_merge($d, $clean);
}

function srp_public_settings() {
    $s = srp_settings();
    return array(
        'session_len'  => (int) $s['session_len'],
        'daily_goal'   => (int) $s['daily_goal'],
        'time_factor'  => (float) $s['time_factor'],
        'strict_stage' => (int) $s['strict_stage'],
        'arith'        => $s['arith'],
        'unlock_all'   => (bool) $s['unlock_all'],
        'disabled'     => $s['disabled'],
        'spot_warmup'  => (bool) $s['spot_warmup'],
        'grad_gate'    => (bool) $s['grad_gate'],
        'spot_every'   => (int) $s['spot_every'],
        'review_rate'  => (float) $s['review_rate'],
        'money_on'     => (bool) $s['money_on'],
        'help_after'   => (int) $s['help_after'],
        'has_pin'      => !empty($s['pin_hash']),
    );
}

/* Keep the learner signed in on the phone for a year. */
add_filter('auth_cookie_expiration', function ($len, $uid, $remember) {
    $s = srp_settings();
    if (!empty($s['long_login']) && (int) $uid === (int) $s['learner_id'] && $uid) {
        return 365 * DAY_IN_SECONDS;
    }
    return $len;
}, 10, 3);

/* ---------------------------------------------------------------- shortcode */

function srp_register_assets() {
    $files = array(
        'sr-engine'    => array('assets/sr-engine.js', array()),
        'sr-templates' => array('assets/sr-templates.js', array('sr-engine')),
        'sr-templates2' => array('assets/sr-templates2.js', array('sr-engine', 'sr-templates')),
        'sr-templates3' => array('assets/sr-templates3.js', array('sr-engine', 'sr-templates')),
        'sr-templates4' => array('assets/sr-templates4.js', array('sr-engine', 'sr-templates', 'sr-types')),
        'sr-templates5' => array('assets/sr-templates5.js', array('sr-engine', 'sr-templates', 'sr-types')),
        'sr-papers'    => array('assets/sr-papers.js', array('sr-engine')),
        'sr-types'     => array('assets/sr-types.js', array('sr-engine', 'sr-papers')),
        'sr-ui'        => array('assets/sr-ui.js', array('sr-engine')),
        'sr-game'      => array('assets/sr-game.js', array('sr-engine')),
        'sr-tricks'    => array('assets/sr-tricks.js', array('sr-engine')),
        'sr-custom'    => array('assets/sr-custom.js', array('sr-engine')),
        'sr-fx'        => array('assets/sr-fx.js', array('sr-engine')),
        'sr-ink'       => array('assets/sr-ink.js', array('sr-engine')),
        'sr-plan'      => array('assets/sr-plan.js', array('sr-engine')),
        'sr-audio'     => array('assets/sr-audio.js', array()),
        'sr-ship'      => array('assets/sr-ship.js', array()),
        'sr-flight'    => array('assets/sr-flight.js', array('sr-ship')),
        'sr-roam'      => array('assets/sr-roam.js', array('sr-ship')),
        'sr-puzzle'    => array('assets/sr-puzzle.js', array('sr-engine')),
        'sr-missions-data' => array('assets/sr-missions-data.js', array('sr-engine')),
        'sr-mission'   => array('assets/sr-mission.js', array('sr-engine', 'sr-flight', 'sr-roam', 'sr-puzzle', 'sr-missions-data')),
        'sr-hangar'    => array('assets/sr-hangar.js', array('sr-ship', 'sr-mission')),
        'sr-app'       => array('assets/sr-app.js', array('sr-engine', 'sr-templates', 'sr-templates2', 'sr-templates3', 'sr-templates4', 'sr-templates5', 'sr-papers', 'sr-types', 'sr-ui', 'sr-game', 'sr-custom', 'sr-tricks', 'sr-fx', 'sr-ink', 'sr-plan', 'sr-audio', 'sr-mission', 'sr-hangar')),
        'sr-admin'     => array('assets/sr-admin.js', array('sr-engine', 'sr-templates', 'sr-templates2', 'sr-templates3', 'sr-templates4', 'sr-templates5', 'sr-papers', 'sr-types', 'sr-tricks', 'sr-game', 'sr-custom')),
    );
    foreach ($files as $h => $f) {
        wp_register_script($h, SRP_URL . $f[0], $f[1], SRP_VER . '.' . filemtime(SRP_DIR . $f[0]), true);
    }
    wp_register_style('sr-font', SRP_URL . 'assets/fonts/inter.css', array(), SRP_VER);
    wp_register_style('sr-css', SRP_URL . 'assets/sr.css', array('sr-font'), SRP_VER . '.' . filemtime(SRP_DIR . 'assets/sr.css'));
    wp_register_style('sr-admin-css', SRP_URL . 'assets/sr-admin.css', array('sr-font'), SRP_VER . '.' . filemtime(SRP_DIR . 'assets/sr-admin.css'));
}
add_action('init', 'srp_register_assets');

/* The practice page is the whole app: it covers the theme's header, menus and footer.
 * Use [sats_reasoning fullscreen="0"] to place it inside the normal page layout instead. */
add_shortcode('sats_reasoning', function ($atts) {
    $atts = shortcode_atts(array('fullscreen' => '1'), $atts, 'sats_reasoning');
    return srp_app_markup($atts['fullscreen'] !== '0', get_permalink());
});

/* The markup for the app, or the login form when nobody is signed in. Used by the shortcode and by the fixed /sats address. */
function srp_app_markup($full, $redirect) {
    wp_enqueue_style('sr-css');
    $cls = 'sr-app' . ($full ? ' sr-full' : '');
    if (!is_user_logged_in()) {
        $form = wp_login_form(array('echo' => false, 'redirect' => $redirect, 'remember' => true, 'value_remember' => true, 'label_log_in' => 'Start'));
        return '<div id="sr-app" class="' . esc_attr($cls) . '"><div class="srp-login"><h2>Maths practice</h2><p>Log in to start.</p>' . $form . '</div></div>'
            . ($full ? '<script>document.documentElement.classList.add("sr-lock")</script>' : '');
    }
    $u = wp_get_current_user();
    wp_enqueue_script('sr-app');
    wp_localize_script('sr-app', 'SR_CFG', array(
        'rest'  => esc_url_raw(rest_url('sats/v1/')),
        'nonce' => wp_create_nonce('wp_rest'),
        'ajax'  => esc_url_raw(admin_url('admin-ajax.php')),
        'user'  => (int) $u->ID,
        'name'  => $u->first_name ? $u->first_name : $u->display_name,
    ));
    return '<div id="sr-app" class="' . esc_attr($cls) . '"></div><noscript><p>This practice page needs JavaScript.</p></noscript>'
        . ($full ? '<script>document.documentElement.classList.add("sr-lock")</script>' : '');
}

/* The fixed address: yoursite.com/sats. It needs no page and no shortcode, and it does not use the theme at all, so
 * nothing else on the site can get in its way. It runs before WordPress decides the address is a 404. */
function srp_sats_url() { return home_url('/sats/'); }
function srp_wants_app() {
    if (isset($_GET['sats'])) { return true; }
    $req = rtrim((string) wp_parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '', PHP_URL_PATH), '/');
    $base = rtrim((string) wp_parse_url(home_url('/sats'), PHP_URL_PATH), '/');
    if ($req === '') { return false; }
    return strcasecmp($req, $base) === 0 || strcasecmp($req, $base === '' ? '/index.php/sats' : preg_replace('#/sats$#', '', $base) . '/index.php/sats') === 0;
}
function srp_serve_app() {
    if (!srp_wants_app()) { return; }
    status_header(200);
    nocache_headers();
    header('Content-Type: text/html; charset=utf-8');
    $body = srp_app_markup(true, srp_sats_url());
    echo '<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>Maths practice</title>' . "\n";
    srp_app_meta(srp_sats_url(), rest_url('sats/v1/manifest') . '?u=sats');
    wp_print_styles();
    echo '</head><body class="srp-sats">' . $body;
    wp_print_footer_scripts();
    echo '</body></html>';
    exit;
}
/* init, not template_redirect: it runs before WordPress works out the address, so no rewrite rule, theme, page or 404 can get in first.
 * /sats is the address; /?sats=1 and /index.php/sats work as well on a server that does not pass pretty addresses to WordPress. */
add_action('init', 'srp_serve_app', 30);

function srp_app_meta($url, $manifest) {
    echo '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">' . "\n";
    echo '<meta name="theme-color" content="#000000">' . "\n";
    echo '<meta name="mobile-web-app-capable" content="yes">' . "\n";
    echo '<meta name="apple-mobile-web-app-capable" content="yes">' . "\n";
    echo '<meta name="apple-mobile-web-app-title" content="Maths">' . "\n";
    echo '<meta name="apple-mobile-web-app-status-bar-style" content="black">' . "\n";
    echo '<link rel="apple-touch-icon" href="' . esc_url(SRP_URL . 'assets/icon-180.png') . '">' . "\n";
    echo '<link rel="manifest" href="' . esc_url($manifest) . '">' . "\n";
    echo '<style>html,body{background:#000;margin:0;touch-action:manipulation;-webkit-text-size-adjust:100%}</style>' . "\n";
}

/* Lets him put the page on the phone's home screen as an app: own icon, no browser bar. */
add_action('wp_head', function () {
    $post = get_post();
    if (!$post || !has_shortcode($post->post_content, 'sats_reasoning')) { return; }
    srp_app_meta(get_permalink($post), rest_url('sats/v1/manifest') . '?p=' . (int) $post->ID);
}, 99);

/* --------------------------------------------------------------------- REST */

add_action('rest_api_init', function () {
    $ns = 'sats/v1';
    $learner = function () { return is_user_logged_in(); };
    $admin = function () { return current_user_can('manage_options'); };
    register_rest_route($ns, '/manifest', array('methods' => 'GET', 'callback' => 'srp_rest_manifest', 'permission_callback' => '__return_true'));
    register_rest_route($ns, '/state', array('methods' => 'GET', 'callback' => 'srp_rest_state', 'permission_callback' => $learner));
    register_rest_route($ns, '/attempt', array('methods' => 'POST', 'callback' => 'srp_rest_attempt', 'permission_callback' => $learner));
    register_rest_route($ns, '/game', array('methods' => 'POST', 'callback' => 'srp_rest_game', 'permission_callback' => $learner));
    register_rest_route($ns, '/help', array(
        array('methods' => 'GET', 'callback' => 'srp_rest_help_list', 'permission_callback' => $learner),
        array('methods' => 'POST', 'callback' => 'srp_rest_help_add', 'permission_callback' => $learner),
    ));
    register_rest_route($ns, '/help/clear', array('methods' => 'POST', 'callback' => 'srp_rest_help_clear', 'permission_callback' => $learner));
    register_rest_route($ns, '/admin/help-clear', array('methods' => 'POST', 'callback' => 'srp_rest_admin_help_clear', 'permission_callback' => $admin));
    register_rest_route($ns, '/lock', array(
        array('methods' => 'GET', 'callback' => 'srp_rest_lock_get', 'permission_callback' => $learner),
        array('methods' => 'POST', 'callback' => 'srp_rest_lock_set', 'permission_callback' => $learner),
    ));
    register_rest_route($ns, '/lock/clear', array('methods' => 'POST', 'callback' => 'srp_rest_lock_clear', 'permission_callback' => $learner));
    register_rest_route($ns, '/admin/lock-clear', array('methods' => 'POST', 'callback' => 'srp_rest_admin_lock_clear', 'permission_callback' => $admin));
    register_rest_route($ns, '/admin/overview', array('methods' => 'GET', 'callback' => 'srp_rest_overview', 'permission_callback' => $admin));
    register_rest_route($ns, '/admin/attempts', array('methods' => 'GET', 'callback' => 'srp_rest_attempts', 'permission_callback' => $admin));
    register_rest_route($ns, '/admin/settings', array('methods' => 'POST', 'callback' => 'srp_rest_settings', 'permission_callback' => $admin));
    register_rest_route($ns, '/admin/stage', array('methods' => 'POST', 'callback' => 'srp_rest_stage', 'permission_callback' => $admin));
    register_rest_route($ns, '/admin/reset', array('methods' => 'POST', 'callback' => 'srp_rest_reset', 'permission_callback' => $admin));
    register_rest_route($ns, '/admin/custom', array('methods' => 'POST', 'callback' => 'srp_rest_custom', 'permission_callback' => $admin));
    register_rest_route($ns, '/admin/mastery', array('methods' => 'POST', 'callback' => 'srp_rest_mastery', 'permission_callback' => $admin));
    register_rest_route($ns, '/admin/money-paid', array('methods' => 'POST', 'callback' => 'srp_rest_money_paid', 'permission_callback' => $admin));
    register_rest_route($ns, '/admin/ntfy-test', array('methods' => 'POST', 'callback' => 'srp_rest_ntfy_test', 'permission_callback' => $admin));
});

function srp_rest_manifest(WP_REST_Request $req) {
    $post = get_post(absint($req->get_param('p')));
    $url = $req->get_param('u') === 'sats' ? srp_sats_url() : (($post && $post->post_status === 'publish' && has_shortcode($post->post_content, 'sats_reasoning')) ? get_permalink($post) : srp_sats_url());
    return rest_ensure_response(array(
        'name'             => 'Maths practice',
        'short_name'       => 'Maths',
        'start_url'        => $url,
        'scope'            => trailingslashit(dirname($url . 'x')),
        'display'          => 'standalone',
        'orientation'      => 'portrait',
        'background_color' => '#000000',
        'theme_color'      => '#000000',
        'icons'            => array(
            array('src' => SRP_URL . 'assets/icon-192.png', 'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any'),
            array('src' => SRP_URL . 'assets/icon-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any'),
        ),
    ));
}

function srp_t($n) { global $wpdb; return $wpdb->prefix . $n; }

function srp_valid_tid($tid) { return is_string($tid) && preg_match('/^[a-z0-9][a-z0-9_]{0,63}$/', $tid); }

function srp_load_mastery($uid) {
    global $wpdb;
    $rows = $wpdb->get_results($wpdb->prepare('SELECT tid, data FROM ' . srp_t('srp_mastery') . ' WHERE user_id = %d', $uid));
    $m = array();
    $game = null;
    foreach ($rows as $r) {
        $d = json_decode($r->data, true);
        if (!is_array($d)) { continue; }
        if ($r->tid === '__game') { $game = $d; } elseif (strpos($r->tid, '__') === 0) { continue; } else { $m[$r->tid] = $d; }
    }
    return array($m, $game);
}

function srp_store($uid, $tid, $data) {
    global $wpdb;
    $json = wp_json_encode($data);
    if (!$json || strlen($json) > ($tid === '__game' ? 60000 : 6000)) { return false; }
    $wpdb->replace(srp_t('srp_mastery'), array('user_id' => $uid, 'tid' => $tid, 'data' => $json, 'updated' => current_time('mysql')), array('%d', '%s', '%s', '%s'));
    return true;
}

/* Saves from the app can arrive late: an answer queued offline is sent after newer ones. Each copy carries the
 * time it was made (game: at, mastery: last), and an older copy never replaces a newer one. */
function srp_store_newer($uid, $tid, $data, $key) {
    global $wpdb;
    $old = $wpdb->get_var($wpdb->prepare('SELECT data FROM ' . srp_t('srp_mastery') . ' WHERE user_id = %d AND tid = %s', $uid, $tid));
    $old = $old ? json_decode($old, true) : null;
    if (is_array($old) && isset($old[$key], $data[$key]) && (float) $old[$key] > (float) $data[$key]) { return false; }
    return srp_store($uid, $tid, $data);
}

/* Pocket money ledger. The server is the authority: it applies the daily cap and the level-up bonus,
 * so the numbers cannot drift. It is only a record. The plugin never pays anything. */
function srp_money_get($uid) {
    global $wpdb;
    $raw = $wpdb->get_var($wpdb->prepare('SELECT data FROM ' . srp_t('srp_mastery') . " WHERE user_id = %d AND tid = '__money'", $uid));
    $m = $raw ? json_decode($raw, true) : array();
    return array_merge(array('earned' => 0, 'paid' => 0, 'day' => '', 'today' => 0, 'lvl' => 1, 'days' => array(), 'events' => array()), is_array($m) ? $m : array());
}

function srp_money_view($uid) {
    $s = srp_settings();
    $m = srp_money_get($uid);
    $today = wp_date('Y-m-d');
    return array(
        'earned' => (int) $m['earned'],
        'paid'   => (int) $m['paid'],
        'today'  => $m['day'] === $today ? (int) $m['today'] : 0,
        'cap'    => (int) $s['money_cap'],
        'per'    => (int) $s['money_per'],
        'bonus'  => (int) $s['money_levelup'],
    );
}

function srp_money_award($uid, $a, $level) {
    $s = srp_settings();
    if (empty($s['money_on'])) { return; }
    $m = srp_money_get($uid);
    $today = wp_date('Y-m-d');
    if ($m['day'] !== $today) { $m['day'] = $today; $m['today'] = 0; }
    $earn = 0;
    if (!empty($a['correct']) && empty($a['hinted']) && (isset($a['given']) ? $a['given'] : '') !== 'spot') {
        $earn = (int) $s['money_per'];
        if ((int) $s['money_cap'] > 0) { $earn = min($earn, max(0, (int) $s['money_cap'] - (int) $m['today'])); }
    }
    $bonus = 0;
    $level = min(60, max(1, (int) $level));
    if ($level > (int) $m['lvl']) {
        $bonus = ($level - (int) $m['lvl']) * (int) $s['money_levelup'];
        $m['lvl'] = $level;
        array_unshift($m['events'], array('d' => $today, 'type' => 'level', 'p' => $bonus, 'note' => 'Reached level ' . $level));
    }
    if (!$earn && !$bonus) { srp_store($uid, '__money', $m); return; }
    $m['today'] += $earn;
    $m['earned'] += $earn + $bonus;
    $m['days'][$today] = (isset($m['days'][$today]) ? (int) $m['days'][$today] : 0) + $earn + $bonus;
    krsort($m['days']);
    $m['days'] = array_slice($m['days'], 0, 45, true);
    $m['events'] = array_slice($m['events'], 0, 30);
    srp_store($uid, '__money', $m);
}

function srp_today_stats($uid) {
    global $wpdb;
    $start = wp_date('Y-m-d') . ' 00:00:00';
    $row = $wpdb->get_row($wpdb->prepare(
        'SELECT COUNT(*) n, COALESCE(SUM(correct),0) ok FROM ' . srp_t('srp_attempts') . " WHERE user_id = %d AND created >= %s AND given <> 'spot'",
        $uid, $start
    ));
    return array('n' => (int) $row->n, 'ok' => (int) $row->ok);
}

/* Per-day correct answers for the last $n days, newest last. A day "meets the goal"
 * when its correct answers reach the daily goal. */
function srp_day_history($uid, $n = 14) {
    global $wpdb;
    $from = wp_date('Y-m-d', time() - ($n - 1) * DAY_IN_SECONDS);
    $rows = $wpdb->get_results($wpdb->prepare(
        'SELECT DATE(created) d, COUNT(*) n, COALESCE(SUM(correct),0) ok FROM ' . srp_t('srp_attempts') . " WHERE user_id = %d AND created >= %s AND given <> 'spot' GROUP BY DATE(created)",
        $uid, $from . ' 00:00:00'
    ));
    $by = array();
    foreach ((array) $rows as $r) { $by[$r->d] = array((int) $r->n, (int) $r->ok); }
    $goal = max(1, (int) srp_settings()['daily_goal']);
    $out = array();
    for ($i = $n - 1; $i >= 0; $i--) {
        $d = wp_date('Y-m-d', time() - $i * DAY_IN_SECONDS);
        $v = isset($by[$d]) ? $by[$d] : array(0, 0);
        $out[] = array('d' => $d, 'n' => $v[0], 'ok' => $v[1], 'met' => $v[1] >= $goal);
    }
    return $out;
}

/* Streak = consecutive days on which the daily goal was met. Today does not break it
 * while the day is still open. */
function srp_streak($uid) {
    global $wpdb;
    $goal = max(1, (int) srp_settings()['daily_goal']);
    $days = $wpdb->get_col($wpdb->prepare(
        'SELECT d FROM (SELECT DATE(created) d, SUM(correct) ok FROM ' . srp_t('srp_attempts') . " WHERE user_id = %d AND given <> 'spot' GROUP BY DATE(created)) x WHERE ok >= %d ORDER BY d DESC LIMIT 400",
        $uid, $goal
    ));
    if (!$days) { return 0; }
    $today = wp_date('Y-m-d');
    $yest = wp_date('Y-m-d', time() - DAY_IN_SECONDS);
    if ($days[0] !== $today && $days[0] !== $yest) { return 0; }
    $n = 0;
    $cursor = strtotime($days[0]);
    foreach ($days as $d) {
        if (strtotime($d) === $cursor) { $n++; $cursor = strtotime('-1 day', $cursor); } else { break; }
    }
    return $n;
}

function srp_rest_state() {
    $uid = get_current_user_id();
    list($m, $game) = srp_load_mastery($uid);
    $t = srp_today_stats($uid);
    $custom = get_option('srp_custom', array());
    return array(
        'settings' => srp_public_settings(),
        'mastery'  => (object) $m,
        'game'     => $game ? $game : null,
        'custom'   => is_array($custom) ? $custom : array(),
        'stats'    => array('today' => $t['n'], 'ok' => $t['ok'], 'streak' => srp_streak($uid), 'history' => srp_day_history($uid, 14)),
        'money'    => srp_money_view($uid),
        'help'     => srp_get_help($uid),
        'lock'     => srp_get_lock($uid),
        'version'  => SRP_VER,
    );
}

/* Questions he marked "I genuinely don't know how to do this". They wait here until a grown-up has gone
 * through them with him. Clearing them makes each kind owed: three clean right answers from him. */
function srp_get_help($uid) {
    $all = get_option('srp_help', array());
    return (is_array($all) && isset($all[$uid]) && is_array($all[$uid])) ? array_values($all[$uid]) : array();
}

function srp_rest_help_list() {
    return array('items' => srp_get_help(get_current_user_id()));
}

function srp_rest_help_add(WP_REST_Request $req) {
    $uid = get_current_user_id();
    $b = $req->get_json_params();
    $i = isset($b['item']) && is_array($b['item']) ? $b['item'] : array();
    $tid = isset($i['tid']) ? $i['tid'] : '';
    if (!srp_valid_tid($tid)) { return new WP_Error('bad_request', 'Bad id', array('status' => 400)); }
    $id = isset($i['id']) ? substr(preg_replace('/[^A-Za-z0-9_\-]/', '', (string) $i['id']), 0, 80) : '';
    if ($id === '') { $id = $tid . '-' . time(); }
    $work = array();
    foreach ((isset($i['working']) && is_array($i['working']) ? array_slice($i['working'], 0, 12) : array()) as $l) {
        $work[] = substr(sanitize_text_field((string) $l), 0, 300);
    }
    $item = array(
        'id'      => $id,
        'tid'     => $tid,
        'title'   => substr(sanitize_text_field(isset($i['title']) ? $i['title'] : $tid), 0, 120),
        'seed'    => (int) (isset($i['seed']) ? $i['seed'] : 0),
        'text'    => substr(sanitize_textarea_field(isset($i['text']) ? $i['text'] : ''), 0, 1500),
        'show'    => substr(sanitize_text_field(isset($i['show']) ? $i['show'] : ''), 0, 200),
        'working' => $work,
        'at'      => wp_date('Y-m-d H:i'),
    );
    $all = get_option('srp_help', array());
    $all = is_array($all) ? $all : array();
    $mine = isset($all[$uid]) && is_array($all[$uid]) ? $all[$uid] : array();
    foreach ($mine as $m) { if ($m['id'] === $id) { return array('ok' => true); } }
    $mine[] = $item;
    $all[$uid] = array_slice($mine, -20);
    update_option('srp_help', $all, false);
    srp_ntfy('He does not know how to start "' . $item['title'] . '". It is saved for you to go through with him at the end of the lesson.', 'Maths practice: a question for you', 4, 'raised_hand');
    return array('ok' => true);
}

function srp_clear_help($uid) {
    $all = get_option('srp_help', array());
    $items = (is_array($all) && isset($all[$uid]) && is_array($all[$uid])) ? $all[$uid] : array();
    unset($all[$uid]);
    update_option('srp_help', is_array($all) ? $all : array(), false);
    $tids = array();
    foreach ($items as $i) { $tids[$i['tid']] = $i['title']; }
    /* each kind he did not know is now owed three clean right answers */
    if ($tids) {
        list(, $game) = srp_load_mastery($uid);
        $game = is_array($game) ? $game : array();
        if (!isset($game['open']) || !is_array($game['open'])) { $game['open'] = array(); }
        foreach ($tids as $tid => $title) { $game['open'][$tid] = array('clean' => 0, 'wrong' => 0, 'title' => $title); }
        $log = isset($game['helpDone']) && is_array($game['helpDone']) ? $game['helpDone'] : array();
        $log[] = array('at' => wp_date('Y-m-d H:i'), 'titles' => array_values($tids));
        $game['helpDone'] = array_slice($log, -30);
        srp_store($uid, '__game', $game);
    }
    return array('ok' => true, 'tids' => array_keys($tids));
}

function srp_rest_help_clear(WP_REST_Request $req) {
    $s = srp_settings();
    $b = $req->get_json_params();
    $pin = isset($b['pin']) && is_string($b['pin']) ? $b['pin'] : '';
    if (empty($s['pin_hash'])) { return new WP_Error('no_pin', 'No grown-up code is set. Clear these from the WordPress dashboard.', array('status' => 400)); }
    if ($pin === '' || !wp_check_password($pin, $s['pin_hash'])) { return new WP_Error('bad_pin', 'That code is not right.', array('status' => 403)); }
    return srp_clear_help(get_current_user_id());
}

function srp_rest_admin_help_clear(WP_REST_Request $req) {
    $b = $req->get_json_params();
    $uid = absint(isset($b['user']) ? $b['user'] : 0);
    if (!$uid) { return new WP_Error('bad_request', 'No user', array('status' => 400)); }
    return srp_clear_help($uid);
}

/* Four wrong on one kind of question locks practice until a grown-up has taught it. The lock holds what he
 * answered so the grown-up can see where it went wrong. Unlocking marks the kind as a weak area: the app then
 * walks him through a worked example line by line, asks him a fresh one, and keeps bringing it back. */
function srp_get_lock($uid) {
    $all = get_option('srp_lock', array());
    return (is_array($all) && isset($all[$uid]) && is_array($all[$uid])) ? $all[$uid] : null;
}

function srp_rest_lock_get() {
    return array('lock' => srp_get_lock(get_current_user_id()));
}

function srp_rest_lock_set(WP_REST_Request $req) {
    $uid = get_current_user_id();
    $b = $req->get_json_params();
    $i = isset($b['lock']) && is_array($b['lock']) ? $b['lock'] : array();
    $tid = isset($i['tid']) ? $i['tid'] : '';
    if (!srp_valid_tid($tid)) { return new WP_Error('bad_request', 'Bad id', array('status' => 400)); }
    if (srp_get_lock($uid)) { return array('ok' => true); }
    $work = array();
    foreach ((isset($i['working']) && is_array($i['working']) ? array_slice($i['working'], 0, 12) : array()) as $l) {
        $work[] = substr(sanitize_text_field((string) $l), 0, 300);
    }
    $tries = array();
    foreach ((isset($i['tries']) && is_array($i['tries']) ? array_slice($i['tries'], -8) : array()) as $t) {
        if (!is_array($t)) { continue; }
        $tries[] = array(
            'seed'  => (int) (isset($t['seed']) ? $t['seed'] : 0),
            'text'  => substr(sanitize_textarea_field(isset($t['text']) ? (string) $t['text'] : ''), 0, 1200),
            'given' => substr(sanitize_text_field(isset($t['given']) ? (string) $t['given'] : ''), 0, 300),
            'show'  => substr(sanitize_text_field(isset($t['show']) ? (string) $t['show'] : ''), 0, 200),
            'work'  => substr(sanitize_textarea_field(isset($t['work']) ? (string) $t['work'] : ''), 0, 800),
        );
    }
    $lock = array(
        'tid'     => $tid,
        'title'   => substr(sanitize_text_field(isset($i['title']) ? $i['title'] : $tid), 0, 120),
        'seed'    => (int) (isset($i['seed']) ? $i['seed'] : 0),
        'text'    => substr(sanitize_textarea_field(isset($i['text']) ? $i['text'] : ''), 0, 1500),
        'show'    => substr(sanitize_text_field(isset($i['show']) ? $i['show'] : ''), 0, 200),
        'working' => $work,
        'tries'   => $tries,
        'at'      => wp_date('Y-m-d H:i'),
    );
    $all = get_option('srp_lock', array());
    $all = is_array($all) ? $all : array();
    $all[$uid] = $lock;
    update_option('srp_lock', $all, false);
    srp_ntfy(count($tries) . ' wrong on "' . $lock['title'] . '". Practice is locked until you teach it. His answers are on the lock screen and the dashboard.', 'Maths practice: locked, needs you', 4, 'lock');
    return array('ok' => true);
}

function srp_clear_lock($uid) {
    $lock = srp_get_lock($uid);
    $all = get_option('srp_lock', array());
    if (is_array($all)) { unset($all[$uid]); update_option('srp_lock', $all, false); }
    if (!$lock) { return array('ok' => true, 'tid' => null); }
    $tid = $lock['tid'];
    list(, $game) = srp_load_mastery($uid);
    $game = is_array($game) ? $game : array();
    foreach (array('open', 'weak') as $k) { if (!isset($game[$k]) || !is_array($game[$k])) { $game[$k] = array(); } }
    $game['open'][$tid] = array('clean' => 0, 'wrong' => 0, 'title' => $lock['title']);
    if (!isset($game['weak'][$tid])) { $game['weak'][$tid] = array('since' => time() * 1000, 'days' => array(), 'title' => $lock['title']); }
    else { $game['weak'][$tid]['days'] = array(); }
    $teach = isset($game['teach']) && is_array($game['teach']) ? $game['teach'] : array();
    if (!in_array($tid, $teach, true)) { $teach[] = $tid; }
    $game['teach'] = $teach;
    $log = isset($game['lockLog']) && is_array($game['lockLog']) ? $game['lockLog'] : array();
    $log[] = array('at' => wp_date('Y-m-d H:i'), 'title' => $lock['title'], 'tid' => $tid);
    $game['lockLog'] = array_slice($log, -30);
    srp_store($uid, '__game', $game);
    return array('ok' => true, 'tid' => $tid);
}

function srp_rest_lock_clear(WP_REST_Request $req) {
    $s = srp_settings();
    $b = $req->get_json_params();
    $pin = isset($b['pin']) && is_string($b['pin']) ? $b['pin'] : '';
    if (empty($s['pin_hash'])) { return new WP_Error('no_pin', 'No grown-up code is set. Unlock from the WordPress dashboard.', array('status' => 400)); }
    if ($pin === '' || !wp_check_password($pin, $s['pin_hash'])) { return new WP_Error('bad_pin', 'That code is not right.', array('status' => 403)); }
    return srp_clear_lock(get_current_user_id());
}

function srp_rest_admin_lock_clear(WP_REST_Request $req) {
    $b = $req->get_json_params();
    $uid = absint(isset($b['user']) ? $b['user'] : 0);
    if (!$uid) { return new WP_Error('bad_request', 'No user', array('status' => 400)); }
    return srp_clear_lock($uid);
}

function srp_rest_attempt(WP_REST_Request $req) {
    global $wpdb;
    $uid = get_current_user_id();
    $b = $req->get_json_params();
    $a = isset($b['attempt']) && is_array($b['attempt']) ? $b['attempt'] : null;
    if (!$a || !srp_valid_tid(isset($a['tid']) ? $a['tid'] : null)) {
        return new WP_Error('bad_request', 'Bad attempt', array('status' => 400));
    }
    $wpdb->insert(srp_t('srp_attempts'), array(
        'user_id'    => $uid,
        'created'    => current_time('mysql'),
        'tid'        => $a['tid'],
        'topic'      => substr(sanitize_text_field(isset($a['topic']) ? $a['topic'] : ''), 0, 64),
        'stage'      => min(5, max(1, (int) (isset($a['stage']) ? $a['stage'] : 1))),
        'seed'       => (int) (isset($a['seed']) ? $a['seed'] : 0),
        'correct'    => empty($a['correct']) ? 0 : 1,
        'in_time'    => empty($a['in_time']) ? 0 : 1,
        'hinted'     => empty($a['hinted']) ? 0 : 1,
        'conf'       => min(3, max(0, (int) (isset($a['conf']) ? $a['conf'] : 0))),
        'secs'       => max(0, min(3600, (float) (isset($a['secs']) ? $a['secs'] : 0))),
        'limit_secs' => max(0, min(3600, (int) (isset($a['limit_secs']) ? $a['limit_secs'] : 0))),
        'given'      => substr(sanitize_text_field(isset($a['given']) ? $a['given'] : ''), 0, 255),
        'expected'   => substr(sanitize_text_field(isset($a['expected']) ? $a['expected'] : ''), 0, 255),
        'working'    => substr(sanitize_textarea_field(isset($a['working']) ? $a['working'] : ''), 0, 1500),
    ));
    if (isset($b['mastery']) && is_array($b['mastery'])) { srp_store_newer($uid, $a['tid'], $b['mastery'], 'last'); }
    if (isset($b['game']) && is_array($b['game'])) { srp_store_newer($uid, '__game', $b['game'], 'at'); }
    srp_money_award($uid, $a, isset($b['level']) ? $b['level'] : 1);
    srp_maybe_notify_done($uid);
    return array('ok' => true, 'money' => srp_money_view($uid));
}

function srp_rest_game(WP_REST_Request $req) {
    $b = $req->get_json_params();
    $ok = isset($b['game']) && is_array($b['game']) ? srp_store_newer(get_current_user_id(), '__game', $b['game'], 'at') : false;
    return array('ok' => true, 'stored' => (bool) $ok);
}

/* -------------------------------------------------------------- admin REST */

function srp_target_user(WP_REST_Request $req) {
    $u = absint($req->get_param('user'));
    if ($u) { return $u; }
    $s = srp_settings();
    if ($s['learner_id']) { return (int) $s['learner_id']; }
    global $wpdb;
    $first = $wpdb->get_var('SELECT user_id FROM ' . srp_t('srp_attempts') . ' GROUP BY user_id ORDER BY MAX(created) DESC LIMIT 1');
    return $first ? (int) $first : get_current_user_id();
}

function srp_rest_overview(WP_REST_Request $req) {
    global $wpdb;
    $uid = srp_target_user($req);
    list($m, $game) = srp_load_mastery($uid);
    $people = array();
    foreach (get_users(array('fields' => array('ID', 'display_name', 'user_login'))) as $u) {
        $people[] = array('id' => (int) $u->ID, 'name' => $u->display_name ? $u->display_name : $u->user_login);
    }
    $recent = $wpdb->get_results($wpdb->prepare('SELECT created, tid, topic, stage, correct, in_time, hinted, conf, secs, limit_secs, given, expected, working FROM ' . srp_t('srp_attempts') . ' WHERE user_id = %d ORDER BY id DESC LIMIT 60', $uid));
    $daily = $wpdb->get_results($wpdb->prepare('SELECT DATE(created) d, COUNT(*) n, SUM(correct) ok FROM ' . srp_t('srp_attempts') . " WHERE user_id = %d AND given <> 'spot' AND created >= %s GROUP BY DATE(created) ORDER BY d DESC", $uid, wp_date('Y-m-d', time() - 30 * DAY_IN_SECONDS) . ' 00:00:00'));
    $custom = get_option('srp_custom', array());
    return array(
        'user'     => $uid,
        'people'   => $people,
        'mastery'  => (object) $m,
        'game'     => $game,
        'help'     => srp_get_help($uid),
        'lock'     => srp_get_lock($uid),
        'recent'   => $recent,
        'daily'    => $daily,
        'streak'   => srp_streak($uid),
        'money'    => srp_money_get($uid),
        'calib'    => $wpdb->get_results($wpdb->prepare('SELECT conf, COUNT(*) n, SUM(correct) ok FROM ' . srp_t('srp_attempts') . " WHERE user_id = %d AND conf > 0 AND created >= %s GROUP BY conf ORDER BY conf", $uid, wp_date('Y-m-d', time() - 30 * DAY_IN_SECONDS) . ' 00:00:00')),
        'settings' => srp_admin_settings(),
        'custom'   => is_array($custom) ? $custom : array(),
        'cron'     => array('next' => wp_next_scheduled('srp_tick'), 'now' => time()),
        'version'  => SRP_VER,
    );
}

function srp_rest_attempts(WP_REST_Request $req) {
    global $wpdb;
    $uid = srp_target_user($req);
    $limit = min(20000, max(1, absint($req->get_param('limit') ? $req->get_param('limit') : 5000)));
    return $wpdb->get_results($wpdb->prepare('SELECT created, tid, topic, stage, correct, in_time, hinted, conf, secs, limit_secs, given, expected, working FROM ' . srp_t('srp_attempts') . ' WHERE user_id = %d ORDER BY id ASC LIMIT %d', $uid, $limit));
}

function srp_rest_settings(WP_REST_Request $req) {
    $new = srp_clean_settings((array) $req->get_json_params());
    update_option('srp_settings', $new);
    srp_schedule();
    return srp_admin_settings();
}

function srp_admin_settings() {
    $s = srp_settings();
    $s['has_pin'] = !empty($s['pin_hash']);
    unset($s['pin_hash']);
    return $s;
}

function srp_rest_stage(WP_REST_Request $req) {
    $b = $req->get_json_params();
    $uid = absint(isset($b['user']) ? $b['user'] : 0);
    if (!$uid) { return new WP_Error('bad_request', 'No user', array('status' => 400)); }
    $tid = isset($b['tid']) ? $b['tid'] : '';
    if (!srp_valid_tid($tid)) { return new WP_Error('bad_request', 'Bad id', array('status' => 400)); }
    list($m) = srp_load_mastery($uid);
    $st = isset($m[$tid]) ? $m[$tid] : array('stage' => 1, 'p' => 0.2, 'stAtt' => 0, 'att' => 0, 'ok' => 0, 'recent' => array(), 'avg' => 0, 'last' => 0, 'mastered' => 0, 'v' => 2);
    $st['stage'] = min(5, max(1, (int) $b['stage']));
    $st['p'] = 0.5;
    $st['stAtt'] = 0;
    srp_store($uid, $tid, $st);
    return array('ok' => true);
}

function srp_rest_reset(WP_REST_Request $req) {
    global $wpdb;
    $b = $req->get_json_params();
    $uid = absint(isset($b['user']) ? $b['user'] : 0);
    if (!$uid) { return new WP_Error('bad_request', 'No user', array('status' => 400)); }
    if (!empty($b['tid'])) {
        if (!srp_valid_tid($b['tid'])) { return new WP_Error('bad_request', 'Bad id', array('status' => 400)); }
        $wpdb->delete(srp_t('srp_mastery'), array('user_id' => $uid, 'tid' => $b['tid']));
    } elseif (!empty($b['everything'])) {
        $wpdb->delete(srp_t('srp_mastery'), array('user_id' => $uid));
    } else {
        return new WP_Error('bad_request', 'Nothing to reset', array('status' => 400));
    }
    return array('ok' => true);
}

function srp_rest_money_paid(WP_REST_Request $req) {
    $b = $req->get_json_params();
    $uid = absint(isset($b['user']) ? $b['user'] : 0);
    $amount = absint(isset($b['amount']) ? $b['amount'] : 0);
    if (!$uid || !$amount) { return new WP_Error('bad_request', 'Need a user and an amount in pence', array('status' => 400)); }
    $m = srp_money_get($uid);
    $owed = max(0, (int) $m['earned'] - (int) $m['paid']);
    $amount = min($amount, $owed);
    $m['paid'] += $amount;
    array_unshift($m['events'], array('d' => wp_date('Y-m-d'), 'type' => 'paid', 'p' => $amount, 'note' => sanitize_text_field(isset($b['note']) ? $b['note'] : 'Paid')));
    $m['events'] = array_slice($m['events'], 0, 30);
    srp_store($uid, '__money', $m);
    return array('ok' => true, 'money' => $m);
}

function srp_rest_mastery(WP_REST_Request $req) {
    $b = $req->get_json_params();
    $uid = absint(isset($b['user']) ? $b['user'] : 0);
    if (!$uid || empty($b['mastery']) || !is_array($b['mastery'])) { return new WP_Error('bad_request', 'Bad request', array('status' => 400)); }
    $n = 0;
    foreach ($b['mastery'] as $tid => $data) {
        if (srp_valid_tid($tid) && is_array($data) && srp_store($uid, $tid, $data)) { $n++; }
    }
    return array('ok' => true, 'updated' => $n);
}

function srp_rest_custom(WP_REST_Request $req) {
    $b = $req->get_json_params();
    $list = isset($b['custom']) && is_array($b['custom']) ? $b['custom'] : array();
    $text = array('id', 'title', 'topic', 'text', 'vars', 'answer', 'require', 'plan', 'wrongPlans', 'wrong', 'steps', 'working', 'prefix', 'suffix');
    $out = array();
    foreach (array_slice($list, 0, 200) as $d) {
        if (!is_array($d)) { continue; }
        $c = array();
        foreach ($text as $k) { $c[$k] = isset($d[$k]) ? substr(sanitize_textarea_field((string) $d[$k]), 0, 3000) : ''; }
        $c['id'] = preg_replace('/[^a-z0-9_]/', '', strtolower($c['id']));
        if ($c['id'] === '' || $c['text'] === '' || $c['answer'] === '') { continue; }
        $c['tier'] = min(5, max(1, (int) (isset($d['tier']) ? $d['tier'] : 2)));
        $c['money'] = !empty($d['money']);
        $out[] = $c;
    }
    update_option('srp_custom', $out, false);
    return array('ok' => true, 'count' => count($out));
}

/* ----------------------------------------------------- ntfy reminders */

add_filter('cron_schedules', function ($s) {
    $s['srp_five'] = array('interval' => 300, 'display' => 'Every five minutes');
    return $s;
});
add_action('srp_tick', 'srp_tick');

function srp_schedule() {
    $s = srp_settings();
    $next = wp_next_scheduled('srp_tick');
    if (!empty($s['ntfy_on'])) {
        if (!$next) { wp_schedule_event(time() + 60, 'srp_five', 'srp_tick'); }
    } elseif ($next) {
        wp_clear_scheduled_hook('srp_tick');
    }
}
add_action('init', 'srp_schedule');

function srp_ntfy($message, $title, $priority = 3, $tags = '') {
    $s = srp_settings();
    if (empty($s['ntfy_topic']) || empty($s['ntfy_server'])) { return new WP_Error('no_topic', 'No ntfy topic set'); }
    $headers = array('Title' => $title, 'Priority' => (string) $priority, 'Content-Type' => 'text/plain; charset=utf-8');
    if ($tags) { $headers['Tags'] = $tags; }
    if (!empty($s['app_url'])) { $headers['Click'] = $s['app_url']; }
    if (!empty($s['ntfy_token'])) { $headers['Authorization'] = 'Bearer ' . $s['ntfy_token']; }
    $res = wp_remote_post(trailingslashit($s['ntfy_server']) . rawurlencode($s['ntfy_topic']), array('body' => $message, 'headers' => $headers, 'timeout' => 10));
    if (is_wp_error($res)) { return $res; }
    $code = wp_remote_retrieve_response_code($res);
    return ($code >= 200 && $code < 300) ? true : new WP_Error('ntfy_http', 'ntfy answered with HTTP ' . $code);
}

/* Runs every five minutes. From the chosen time it sends a reminder every N
 * minutes until the day's goal has been met, or the cut-off time passes. */
function srp_tick() {
    $s = srp_settings();
    if (empty($s['ntfy_on']) || empty($s['ntfy_topic']) || empty($s['learner_id'])) { return; }
    $now = wp_date('H:i');
    if ($now < $s['ntfy_time'] || $now > $s['ntfy_until']) { return; }
    $uid = (int) $s['learner_id'];
    $t = srp_today_stats($uid);
    if ($t['ok'] >= (int) $s['daily_goal']) { return; }
    $state = get_option('srp_ntfy_state', array());
    $today = wp_date('Y-m-d');
    if (!is_array($state) || ($state['date'] ?? '') !== $today) { $state = array('date' => $today, 'n' => 0, 'last' => 0); }
    if (time() - (int) $state['last'] < (int) $s['ntfy_repeat'] * 60) { return; }
    $state['n']++;
    $state['last'] = time();
    update_option('srp_ntfy_state', $state, false);
    $left = max(0, (int) $s['daily_goal'] - $t['ok']);
    if ($state['n'] === 1) {
        srp_ntfy("Maths reasoning practice is ready. $left right answers to bank, about " . max(5, (int) round($left * 1.3)) . ' minutes.', 'Time for maths practice', 3, 'books');
    } else {
        srp_ntfy("Still waiting: today's maths practice ($left right answers still to bank). Reminder " . $state['n'] . '.', 'Maths practice not done yet', $state['n'] >= 4 ? 4 : 3, 'alarm_clock');
    }
}

function srp_maybe_notify_done($uid) {
    $s = srp_settings();
    if (empty($s['ntfy_on']) || empty($s['ntfy_topic']) || (int) $s['learner_id'] !== (int) $uid) { return; }
    $t = srp_today_stats($uid);
    $state = get_option('srp_ntfy_state', array());
    $today = wp_date('Y-m-d');
    if ($t['ok'] >= (int) $s['daily_goal'] && (!is_array($state) || ($state['done'] ?? '') !== $today)) {
        $state = is_array($state) ? $state : array();
        $state['done'] = $today;
        update_option('srp_ntfy_state', $state, false);
        srp_ntfy('Done for today: ' . $t['ok'] . ' of ' . $t['n'] . ' correct.', 'Maths practice done', 2, 'white_check_mark');
    }
}

function srp_rest_ntfy_test() {
    $r = srp_ntfy('This is a test reminder from the SATs practice plugin.', 'Test reminder', 3, 'bell');
    if (is_wp_error($r)) { return new WP_Error('ntfy_failed', $r->get_error_message(), array('status' => 502)); }
    return array('ok' => true);
}

/* ------------------------------------------------------------------- admin */

add_action('admin_menu', function () {
    add_menu_page('SATs Reasoning', 'SATs Reasoning', 'manage_options', 'srp-admin', function () {
        echo '<div class="wrap srp-wrap"><h1 class="srp-h1">SATs Reasoning <span>Practice</span></h1><div id="srp-admin">Loading...</div></div>';
    }, 'dashicons-welcome-learn-more', 58);
});
add_action('admin_enqueue_scripts', function ($hook) {
    if ($hook !== 'toplevel_page_srp-admin') { return; }
    wp_enqueue_style('sr-admin-css');
    wp_enqueue_script('sr-admin');
    wp_localize_script('sr-admin', 'SRP_ADMIN', array(
        'rest'  => esc_url_raw(rest_url('sats/v1/')),
        'nonce' => wp_create_nonce('wp_rest'),
        'page'  => srp_sats_url(),
    ));
});
