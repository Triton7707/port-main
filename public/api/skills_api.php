<?php
require __DIR__ . '/_init.php';
require __DIR__ . '/../../class/Skill.php';

$skill = new Skill($db);
$id = (int) ($_GET['id'] ?? $input['id'] ?? 0);

if ($method !== 'GET') {
    require_admin($db);
}
if ($method === 'POST' || $method === 'PUT') {
    $fields = [
        text($input, 'skill_name', 'Skills', 100, true),
        text($input, 'proficiency_level', 'Proficiency', 50) ?? '',
        text($input, 'category', 'Category', 50) ?? 'Technical',
    ];
}
if (($method === 'PUT' || $method === 'DELETE') && !$skill->getSkillById($id)) {
    fail('Skill not found', 404);
}

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            respond(['status' => 'success', 'skill' => $skill->getSkillById($id) ?: null]);
        }
        respond(['status' => 'success', 'skills' => $skill->getAllSkills()]);

    case 'POST':
        $skill->addSkill(...$fields);
        success('Skill added successfully');

    case 'PUT':
        $skill->updateSkill($id, ...$fields);
        success('Skill updated successfully');

    case 'DELETE':
        $skill->deleteSkill($id);
        success('Skill deleted successfully');

    default:
        fail('Method not allowed', 405);
}
