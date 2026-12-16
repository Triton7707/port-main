<?php
require __DIR__ . '/_init.php';
require __DIR__ . '/../../class/Profile.php';

const PROFILE_ID = 1; // the site shows a single profile
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Saves an uploaded picture (data:image/...;base64,...) and returns its path.
function save_image($dataUrl) {
    $parts = explode(',', $dataUrl, 2);
    $data = count($parts) === 2 ? base64_decode($parts[1], true) : false;
    if ($data === false) {
        fail('The image could not be read', 422);
    }
    if (strlen($data) > MAX_IMAGE_BYTES) {
        fail('The image is too large (max 5 MB)', 422);
    }

    // Trust the file's actual content, not the type the browser claims.
    $info = @getimagesizefromstring($data);
    $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/gif' => 'gif', 'image/webp' => 'webp'];
    if (!$info || !isset($extensions[$info['mime']])) {
        fail('Please upload a JPG, PNG, GIF or WebP image', 422);
    }

    $folder = __DIR__ . '/../assets/img';
    $filename = 'profile_' . time() . '_' . bin2hex(random_bytes(6)) . '.' . $extensions[$info['mime']];
    if ((!is_dir($folder) && !mkdir($folder, 0755, true)) || @file_put_contents("$folder/$filename", $data) === false) {
        error_log("Cannot write to $folder");
        fail('The image could not be saved. Make public/assets/img writable on the server.', 500);
    }
    return 'assets/img/' . $filename;
}

// Accepts a new upload, the path of an earlier upload, or an external image address.
function image_value($input) {
    $image = $input['profile_image'] ?? '';
    if (is_string($image) && strpos($image, 'data:') === 0) {
        return save_image($image);
    }
    if (is_string($image) && preg_match('~^assets/img/[A-Za-z0-9._-]+$~', $image)) {
        return $image;
    }
    if (is_string($image) && $image !== '' && !preg_match('~^https?://~i', $image)) {
        fail('The image address must start with http:// or https://', 422);
    }
    return url_value($input, 'profile_image', 'Image URL');
}

$profile = new Profile($db);

switch ($method) {
    case 'GET':
        respond(['status' => 'success', 'data' => $profile->getProfileById(PROFILE_ID) ?: null]);

    case 'PUT':
        require_admin($db);
        $data = [
            'full_name' => text($input, 'full_name', 'Full name', 100, true),
            'title' => text($input, 'title', 'Title', 100, true),
            'email' => text($input, 'email', 'Email', 100, true),
            'phone' => text($input, 'phone', 'Phone', 20),
            'bio' => text($input, 'bio', 'Bio', 5000),
        ];
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            fail('Please enter a valid email address', 422);
        }
        $data['profile_image'] = image_value($input);

        $profile->saveProfile(PROFILE_ID, $data);
        success('Profile updated', ['data' => $profile->getProfileById(PROFILE_ID)]);

    default:
        fail('Method not allowed', 405);
}
