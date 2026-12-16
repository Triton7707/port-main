<?php
require __DIR__ . '/_init.php';

Auth::startSession();
$auth = new Auth($db);

function session_info($user) {
    return [
        'logged_in' => (bool) $user,
        'username' => $user ? $user['username'] : null,
        'must_change_password' => $user ? (bool) $user['must_change_password'] : false,
    ];
}

if ($method === 'GET') {
    respond(['status' => 'success'] + session_info($auth->user()));
}
if ($method !== 'POST') {
    fail('Method not allowed', 405);
}

// Passwords are used exactly as typed, so they are not trimmed.
function raw($input, $key) {
    return isset($input[$key]) && is_string($input[$key]) ? $input[$key] : '';
}

switch ($input['action'] ?? '') {
    case 'login':
        if ($auth->isBlocked()) {
            fail('Too many failed attempts. Try again in ' . Auth::ATTEMPT_WINDOW_MINUTES . ' minutes.', 429, ['logged_in' => false]);
        }
        $user = $auth->login(trim(raw($input, 'username')), raw($input, 'password'));
        if (!$user) {
            fail('Invalid username or password', 401, ['logged_in' => false]);
        }
        success('Login successful', session_info($user));

    case 'logout':
        Auth::logout();
        success('Logged out successfully', ['logged_in' => false]);

    case 'change_password':
        $user = $auth->user();
        if (!$user) {
            fail('Please log in again', 401);
        }
        $error = $auth->changeCredentials(
            $user,
            raw($input, 'current_password'),
            trim(raw($input, 'username')),
            raw($input, 'new_password')
        );
        if ($error) {
            fail($error, 422);
        }
        success('Login details updated', session_info($auth->user()));

    default:
        fail('Unknown action');
}
