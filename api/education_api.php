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
include '../class/Education.php';

$database = new Database();
$db = $database->getConnection();
$edu = new Education($db);
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
  case 'GET':
    if (isset($_GET['id'])) {
      $data = $edu->getEducationById($_GET['id']);
      echo json_encode(["status" => "success", "education" => $data]);
    } else {
      $data = $edu->getAllEducation();
      echo json_encode(["status" => "success", "educations" => $data]);
    }
    break;

  case 'POST':
    $input = json_decode(file_get_contents("php://input"), true);
    if ($edu->addEducation($input['institution'] ?? '', $input['degree'] ?? '', $input['field_of_study'] ?? '', $input['start_date'] ?? null, $input['end_date'] ?? null, $input['description'] ?? null)) {
      echo json_encode(["status" => "success", "message" => "Education added successfully"]);
    } else {
      echo json_encode(["status" => "error", "message" => "Failed to add education"]);
    }
    break;

  case 'PUT':
    $input = json_decode(file_get_contents("php://input"), true);
    if ($edu->updateEducation($input['id'], $input['institution'] ?? '', $input['degree'] ?? '', $input['field_of_study'] ?? '', $input['start_date'] ?? null, $input['end_date'] ?? null, $input['description'] ?? null)) {
      echo json_encode(["status" => "success", "message" => "Education updated successfully"]);
    } else {
      echo json_encode(["status" => "error", "message" => "Failed to update education"]);
    }
    break;

  case 'DELETE':
    if (isset($_GET['id']) && $edu->deleteEducation($_GET['id'])) {
      echo json_encode(["status" => "success", "message" => "Education deleted successfully"]);
    } else {
      echo json_encode(["status" => "error", "message" => "Failed to delete education"]);
    }
    break;

  default:
    echo json_encode(["status" => "error", "message" => "Invalid request method"]);
}
?>