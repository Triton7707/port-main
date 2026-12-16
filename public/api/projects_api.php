<?php
require __DIR__ . '/_init.php';
require __DIR__ . '/../../class/Project.php';

$project = new Project($db);
$id = (int) ($_GET['id'] ?? $input['id'] ?? 0);

if ($method !== 'GET') {
    require_admin($db);
}
if ($method === 'POST' || $method === 'PUT') {
    $fields = [
        text($input, 'title', 'Title', 150, true),
        text($input, 'description', 'Description', 5000),
        url_value($input, 'link', 'Link'),
        text($input, 'tech_stack', 'Tech stack', 255),
        date_value($input, 'project_date', 'Project date'),
    ];
}
if (($method === 'PUT' || $method === 'DELETE') && !$project->getProjectById($id)) {
    fail('Project not found', 404);
}

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            respond(['status' => 'success', 'project' => $project->getProjectById($id) ?: null]);
        }
        respond(['status' => 'success', 'projects' => $project->getAllProjects()]);

    case 'POST':
        $project->addProject(...$fields);
        success('Project added successfully');

    case 'PUT':
        $project->updateProject($id, ...$fields);
        success('Project updated successfully');

    case 'DELETE':
        $project->deleteProject($id);
        success('Project deleted successfully');

    default:
        fail('Method not allowed', 405);
}
