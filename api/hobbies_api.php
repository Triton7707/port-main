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
include '../class/Hobby.php';

$database = new Database();
$db = $database->getConnection();
$hobby = new Hobby($db);
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
  case 'GET':
    if (isset($_GET['id'])) {
      $data = $hobby->getHobbyById($_GET['id']);
      echo json_encode(["status" => "success", "hobby" => $data]);
    } else {
      $data = $hobby->getAllHobbies();
      echo json_encode(["status" => "success", "hobbies" => $data]);
    }
    break;

  case 'POST':
    $input = json_decode(file_get_contents("php://input"), true);
    if ($hobby->addHobby($input['hobby_name'], $input['description'] ?? null)) {
      echo json_encode(["status" => "success", "message" => "Hobby added successfully"]);
    } else {
      echo json_encode(["status" => "error", "message" => "Failed to add hobby"]);
    }
    break;

  case 'PUT':
    $input = json_decode(file_get_contents("php://input"), true);
    if ($hobby->updateHobby($input['id'], $input['hobby_name'], $input['description'] ?? null)) {
      echo json_encode(["status" => "success", "message" => "Hobby updated successfully"]);
    } else {
      echo json_encode(["status" => "error", "message" => "Failed to update hobby"]);
    }
    break;

  case 'DELETE':
    if (isset($_GET['id']) && $hobby->deleteHobby($_GET['id'])) {
      echo json_encode(["status" => "success", "message" => "Hobby deleted successfully"]);
    } else {
      echo json_encode(["status" => "error", "message" => "Failed to delete hobby"]);
    }
    break;

  default:
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}
?>