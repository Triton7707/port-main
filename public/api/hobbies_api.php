<?php
require __DIR__ . '/_init.php';
require __DIR__ . '/../../class/Hobby.php';

$hobby = new Hobby($db);
$id = (int) ($_GET['id'] ?? $input['id'] ?? 0);

if ($method !== 'GET') {
    require_admin($db);
}
if ($method === 'POST' || $method === 'PUT') {
    $fields = [
        text($input, 'hobby_name', 'Hobby name', 150, true),
        text($input, 'description', 'Description', 5000),
    ];
}
if (($method === 'PUT' || $method === 'DELETE') && !$hobby->getHobbyById($id)) {
    fail('Hobby not found', 404);
}

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            respond(['status' => 'success', 'hobby' => $hobby->getHobbyById($id) ?: null]);
        }
        respond(['status' => 'success', 'hobbies' => $hobby->getAllHobbies()]);

    case 'POST':
        $hobby->addHobby(...$fields);
        success('Hobby added successfully');

    case 'PUT':
        $hobby->updateHobby($id, ...$fields);
        success('Hobby updated successfully');

    case 'DELETE':
        $hobby->deleteHobby($id);
        success('Hobby deleted successfully');

    default:
        fail('Method not allowed', 405);
}
