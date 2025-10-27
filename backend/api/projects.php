<?php
/**
 * Storybook AI - Projects API
 * Handles CRUD operations for projects
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Extract project ID from path if present
preg_match('#/api/projects/(\d+)#', $path, $matches);
$projectId = $matches[1] ?? null;

// TODO: Add authentication middleware
$userId = 1; // Hardcoded for now

switch ($method) {
    case 'GET':
        if ($projectId) {
            // Get single project
            $stmt = $db->prepare("
                SELECT id, title, description, status, target_age, reading_level, 
                       created_at, updated_at
                FROM projects 
                WHERE id = ? AND user_id = ?
            ");
            $stmt->execute([$projectId, $userId]);
            $project = $stmt->fetch();
            
            if (!$project) {
                Response::notFound('Project not found');
            }
            
            // Get associated stories with full content
            $stmt = $db->prepare("
                SELECT id, title, theme, age_group, content, outline, layout_type, 
                       layout_options, created_at, updated_at 
                FROM stories 
                WHERE project_id = ?
                ORDER BY created_at DESC
            ");
            $stmt->execute([$projectId]);
            $project['stories'] = $stmt->fetchAll();
            
            Response::success($project);
        } else {
            // Get all projects for user
            $stmt = $db->prepare("
                SELECT p.id, p.title, p.description, p.status, p.target_age, 
                       p.reading_level, p.created_at, p.updated_at,
                       COUNT(DISTINCT s.id) as story_count,
                       COUNT(DISTINCT c.id) as chapter_count,
                       COUNT(DISTINCT a.id) as asset_count
                FROM projects p
                LEFT JOIN stories s ON s.project_id = p.id
                LEFT JOIN chapters c ON c.project_id = p.id
                LEFT JOIN assets a ON a.project_id = p.id
                WHERE p.user_id = ?
                GROUP BY p.id
                ORDER BY p.updated_at DESC
            ");
            $stmt->execute([$userId]);
            $projects = $stmt->fetchAll();
            
            Response::success($projects);
        }
        break;
    
    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (empty($data['title'])) {
            Response::error('Title is required', 400);
        }
        
        $stmt = $db->prepare("
            INSERT INTO projects (user_id, title, description, status, target_age, reading_level)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $userId,
            $data['title'],
            $data['description'] ?? null,
            $data['status'] ?? 'draft',
            $data['targetAge'] ?? null,
            $data['readingLevel'] ?? null
        ]);
        
        $newProjectId = $db->lastInsertId();
        
        Response::success(['id' => $newProjectId], 'Project created successfully');
        break;
    
    case 'PUT':
        if (!$projectId) {
            Response::error('Project ID is required', 400);
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Verify ownership
        $stmt = $db->prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?");
        $stmt->execute([$projectId, $userId]);
        if (!$stmt->fetch()) {
            Response::forbidden('Access denied');
        }
        
        $updates = [];
        $params = [];
        
        if (isset($data['title'])) {
            $updates[] = "title = ?";
            $params[] = $data['title'];
        }
        if (isset($data['description'])) {
            $updates[] = "description = ?";
            $params[] = $data['description'];
        }
        if (isset($data['status'])) {
            $updates[] = "status = ?";
            $params[] = $data['status'];
        }
        if (isset($data['targetAge'])) {
            $updates[] = "target_age = ?";
            $params[] = $data['targetAge'];
        }
        if (isset($data['readingLevel'])) {
            $updates[] = "reading_level = ?";
            $params[] = $data['readingLevel'];
        }
        
        if (empty($updates)) {
            Response::error('No fields to update', 400);
        }
        
        $params[] = $projectId;
        $sql = "UPDATE projects SET " . implode(', ', $updates) . " WHERE id = ?";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        
        Response::success(null, 'Project updated successfully');
        break;
    
    case 'DELETE':
        if (!$projectId) {
            Response::error('Project ID is required', 400);
        }
        
        // Verify ownership
        $stmt = $db->prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?");
        $stmt->execute([$projectId, $userId]);
        if (!$stmt->fetch()) {
            Response::forbidden('Access denied');
        }
        
        $stmt = $db->prepare("DELETE FROM projects WHERE id = ?");
        $stmt->execute([$projectId]);
        
        Response::success(null, 'Project deleted successfully');
        break;
    
    default:
        Response::error('Method not allowed', 405);
}
