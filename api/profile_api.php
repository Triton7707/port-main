<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include 'database.php';
include '../class/Profile.php';

$database = new Database();
$db = $database->getConnection();
$profile = new Profile($db);

// helper: save base64 data URL (data:image/...) to public/assets/img and return the relative path
function saveBase64Image($dataUrl) {
    if (!preg_match('/^data:(image\/\w+);base64,/', $dataUrl, $matches)) return false;
    $mime = $matches[1];
    $parts = explode(',', $dataUrl);
    if (count($parts) !== 2) return false;
    $data = base64_decode($parts[1]);
    if ($data === false) return false;

    $extMap = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/gif' => 'gif',
        'image/webp' => 'webp',
        'image/svg+xml' => 'svg'
    ];

    $ext = isset($extMap[$mime]) ? $extMap[$mime] : 'png';
    $uploadsDir = __DIR__ . '/../public/assets/img';
    if (!is_dir($uploadsDir)) {
        if (!mkdir($uploadsDir, 0755, true)) return false;
    }

    $filename = 'profile_' . time() . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
    $filePath = $uploadsDir . '/' . $filename;

    if (file_put_contents($filePath, $data) === false) return false;

    // return web-relative path used in the app
    return 'assets/img/' . $filename;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if(isset($_GET['id'])) {
            $data = $profile->getProfileById($_GET['id']);
        } else {
            $data = $profile->getAllProfiles();
        }
        echo json_encode(["status" => "success", "data" => $data]);
        break;

    case 'POST':
        $input = json_decode(file_get_contents("php://input"), true);
        // handle base64 image upload (save to disk and store the path)
        if (!empty($input['profile_image']) && strpos($input['profile_image'], 'data:') === 0) {
            $saved = saveBase64Image($input['profile_image']);
            if ($saved === false) {
                echo json_encode(["status" => "error", "message" => "Failed to save image"]);
                break;
            }
            $input['profile_image'] = $saved;
        }

        if ($profile->addProfile($input)) {
            echo json_encode(["status" => "success", "message" => "Profile added"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to add profile"]);
        }
        break;

    case 'PUT':
        if(!isset($_GET['id'])) {
            echo json_encode(["status" => "error", "message" => "ID required"]);
            break;
        }
        $id = $_GET['id'];
        $input = json_decode(file_get_contents("php://input"), true);
        // handle base64 image upload (save to disk and store the path)
        if (!empty($input['profile_image']) && strpos($input['profile_image'], 'data:') === 0) {
            $saved = saveBase64Image($input['profile_image']);
            if ($saved === false) {
                echo json_encode(["status" => "error", "message" => "Failed to save image"]);
                break;
            }
            $input['profile_image'] = $saved;
        }

        if ($profile->updateProfile($id, $input)) {
            echo json_encode(["status" => "success", "message" => "Profile updated"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Update failed"]);
        }
        break;

    case 'DELETE':
        if(!isset($_GET['id'])) {
            echo json_encode(["status" => "error", "message" => "ID required"]);
            break;
        }
        $id = $_GET['id'];
        if ($profile->deleteProfile($id)) {
            echo json_encode(["status" => "success", "message" => "Profile deleted"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Delete failed"]);
        }
        break;

    default:
        echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}
?>
