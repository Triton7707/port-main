<?php
require __DIR__ . '/_init.php';
require __DIR__ . '/../../class/Education.php';

$education = new Education($db);
$id = (int) ($_GET['id'] ?? $input['id'] ?? 0);

if ($method !== 'GET') {
    require_admin($db);
}
if ($method === 'POST' || $method === 'PUT') {
    $fields = [
        text($input, 'institution', 'Institution', 255, true),
        text($input, 'degree', 'Degree', 255),
        text($input, 'field_of_study', 'Field of study', 255),
        date_value($input, 'start_date', 'Start date'),
        date_value($input, 'end_date', 'End date'),
        text($input, 'description', 'Description', 5000),
    ];
}
if (($method === 'PUT' || $method === 'DELETE') && !$education->getEducationById($id)) {
    fail('Education not found', 404);
}

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            respond(['status' => 'success', 'education' => $education->getEducationById($id) ?: null]);
        }
        respond(['status' => 'success', 'educations' => $education->getAllEducation()]);

    case 'POST':
        $education->addEducation(...$fields);
        success('Education added successfully');

    case 'PUT':
        $education->updateEducation($id, ...$fields);
        success('Education updated successfully');

    case 'DELETE':
        $education->deleteEducation($id);
        success('Education deleted successfully');

    default:
        fail('Method not allowed', 405);
}
