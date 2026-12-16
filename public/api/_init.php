<?php
// Shared setup for every API endpoint: $db, $method, $input and the helpers below.

ini_set('display_errors', '0'); // a PHP warning printed into the output would break the JSON
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data, JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function success($message, $extra = []) {
    respond(['status' => 'success', 'message' => $message] + $extra);
}

function fail($message, $status = 400, $extra = []) {
    respond(['status' => 'error', 'message' => $message] + $extra, $status);
}

set_exception_handler(function ($e) {
    error_log($e); // full details go to the server log, never to the visitor
    fail($e instanceof PDOException ? 'Database error. Please try again later.' : 'Server error. Please try again later.', 500);
});

require __DIR__ . '/../../class/Database.php';
require __DIR__ . '/../../class/Auth.php';

$method = $_SERVER['REQUEST_METHOD'] === 'HEAD' ? 'GET' : $_SERVER['REQUEST_METHOD'];
if ($method !== 'GET') {
    // Together with the SameSite cookie this stops other websites from posting on your behalf.
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) {
        fail('Expected a JSON request', 415);
    }
}
// Many shared hosts block PUT and DELETE, so the site sends POST with ?_method=PUT or DELETE.
if ($method === 'POST' && in_array($_GET['_method'] ?? '', ['PUT', 'DELETE'], true)) {
    $method = $_GET['_method'];
}

$input = [];
if ($method === 'POST' || $method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        fail('The request was empty or too large');
    }
}

$db = (new Database())->getConnection();

/** Stops the request unless the admin is logged in and has replaced the default password. */
function require_admin($db) {
    $user = (new Auth($db))->user();
    if (!$user) {
        fail('Please log in again', 401);
    }
    if ($user['must_change_password']) {
        fail('Change the default password first', 403);
    }
}

function text($input, $key, $label, $max, $required = false) {
    $value = $input[$key] ?? '';
    $value = is_scalar($value) ? trim((string) $value) : '';
    if ($value === '') {
        if ($required) fail("$label is required", 422);
        return null;
    }
    // Count characters, not bytes, without needing the mbstring extension.
    if (preg_match_all('/./us', $value) > $max) {
        fail("$label is too long (max $max characters)", 422);
    }
    return $value;
}

function date_value($input, $key, $label) {
    $value = text($input, $key, $label, 10);
    if ($value === null) return null;

    $date = DateTime::createFromFormat('!Y-m-d', $value);
    if (!$date || $date->format('Y-m-d') !== $value) {
        fail("$label is not a valid date", 422);
    }
    return $value;
}

function url_value($input, $key, $label) {
    $value = text($input, $key, $label, 247);
    if ($value === null) return null;

    if (!preg_match('~^[a-z][a-z0-9+.-]*:~i', $value)) {
        $value = 'https://' . ltrim($value, '/');
    }
    if (!preg_match('~^https?://~i', $value) || !filter_var($value, FILTER_VALIDATE_URL)) {
        fail("$label must be a valid http(s) address", 422);
    }
    return $value;
}
