<?php
/**
 * Storybook AI - Stories API
 * Handles CRUD operations for stories, concepts, and images
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Extract story ID from path if present
preg_match('#/api/stories/(\d+)#', $path, $matches);
$storyId = $matches[1] ?? null;

// TODO: Add authentication middleware
$userId = 1; // Hardcoded for now

switch ($method) {
    case 'GET':
        if ($storyId) {
            // Get single story with concepts and images
            $stmt = $db->prepare("
                SELECT s.* 
                FROM stories s
                JOIN projects p ON p.id = s.project_id
                WHERE s.id = ? AND p.user_id = ?
            ");
            $stmt->execute([$storyId, $userId]);
            $story = $stmt->fetch();
            
            if (!$story) {
                Response::notFound('Story not found');
            }
            
            // Decode JSON fields
            $story['outline'] = json_decode($story['outline'], true);
            $story['layout_options'] = json_decode($story['layout_options'], true);
            
            // Get concepts
            $stmt = $db->prepare("
                SELECT concept_type, concept_id, name, description, metadata
                FROM story_concepts
                WHERE story_id = ?
            ");
            $stmt->execute([$storyId]);
            $conceptsRaw = $stmt->fetchAll();
            
            $story['concepts'] = [
                'characters' => [],
                'scenes' => [],
                'objects' => []
            ];
            
            foreach ($conceptsRaw as $concept) {
                $type = $concept['concept_type'] . 's';
                $story['concepts'][$type][] = [
                    'id' => $concept['concept_id'],
                    'name' => $concept['name'],
                    'description' => $concept['description'],
                    'metadata' => json_decode($concept['metadata'], true)
                ];
            }
            
            // Get images
            $stmt = $db->prepare("
                SELECT concept_type, concept_id, image_url, is_selected, metadata
                FROM concept_images
                WHERE story_id = ?
            ");
            $stmt->execute([$storyId]);
            $imagesRaw = $stmt->fetchAll();
            
            $story['images'] = [];
            $story['selectedImages'] = [];
            
            foreach ($imagesRaw as $image) {
                $key = $image['concept_type'] . '.' . $image['concept_id'];
                
                if (!isset($story['images'][$key])) {
                    $story['images'][$key] = [];
                }
                
                $story['images'][$key][] = [
                    'url' => $image['image_url'],
                    'metadata' => json_decode($image['metadata'], true)
                ];
                
                if ($image['is_selected']) {
                    $story['selectedImages'][$key] = $image['image_url'];
                }
            }
            
            Response::success($story);
        } else {
            // Get all stories for a project
            $projectId = $_GET['projectId'] ?? null;
            
            if (!$projectId) {
                Response::error('Project ID is required', 400);
            }
            
            // Verify project ownership
            $stmt = $db->prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?");
            $stmt->execute([$projectId, $userId]);
            if (!$stmt->fetch()) {
                Response::forbidden('Access denied');
            }
            
            $stmt = $db->prepare("
                SELECT id, title, theme, age_group, layout_type, created_at, updated_at
                FROM stories
                WHERE project_id = ?
                ORDER BY created_at DESC
            ");
            $stmt->execute([$projectId]);
            $stories = $stmt->fetchAll();
            
            Response::success($stories);
        }
        break;
    
    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['projectId']) || empty($data['title'])) {
            Response::error('Project ID and title are required', 400);
        }

        // Verify project ownership once
        $stmt = $db->prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?");
        $stmt->execute([$data['projectId'], $userId]);
        if (!$stmt->fetch()) {
            Response::forbidden('Access denied');
        }

        $theme = trim($data['theme'] ?? '');
        $ageGroup = trim($data['ageGroup'] ?? '');
        $userPrompt = trim($data['prompt'] ?? '');

        if ($theme === '' && $userPrompt === '') {
            Response::error('Either a theme or a prompt is required', 400);
        }

        // Build combined prompt
        $promptSections = [];
        if ($theme !== '') $promptSections[] = "Theme: $theme";
        if ($ageGroup !== '') $promptSections[] = "Target Age Group: $ageGroup";
        if ($userPrompt !== '') $promptSections[] = "User Request: $userPrompt";

        $combinedPrompt = implode("\n", $promptSections) . "\n\nInstructions:\n" .
            "Write an original, engaging children’s story that is appropriate for the specified age group. " .
            "Use clear, age-appropriate language, encourage imagination, avoid explicit violence, mature topics, brand references, or personal data. " .
            "Include a clear beginning, middle, and end. If a moral fits naturally, include it subtly. Return only the story text.";

        // Load config / API key
        $config = require __DIR__ . '/../config/config.php';
        $apiKey = $config['openrouter']['api_key'];
        $baseUrl = $config['openrouter']['base_url'];
        $model = $config['openrouter']['default_model'];
        if (!$apiKey) {
            error_log('OpenRouter API Key missing at generation time');
            Response::error('Server configuration error (API key missing)', 500);
        }

        $payload = [
            'model' => $model,
            'messages' => [
                [
                    'role' => 'system',
                    'content' => 'You are a helpful assistant that writes safe, imaginative, age-appropriate children\'s stories. Keep content wholesome, inclusive, and positive.'
                ],
                [
                    'role' => 'user',
                    'content' => $combinedPrompt
                ]
            ]
        ];

        $ch = curl_init("$baseUrl/chat/completions");
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            "Authorization: Bearer $apiKey",
            "Content-Type: application/json",
            "Accept: application/json"
        ]);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
        $result = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlErr = curl_error($ch);
        curl_close($ch);

        if ($curlErr) {
            error_log('cURL error (OpenRouter): ' . $curlErr);
            Response::error('Story generation failed (network)', 502);
        }
        if ($httpCode !== 200 || !$result) {
            error_log('OpenRouter API error: HTTP ' . $httpCode . ' Response: ' . $result);
            Response::error('Failed to generate story from model', 502);
        }

        $response = json_decode($result, true);
        $storyContent = $response['choices'][0]['message']['content'] ?? null;
        if (!$storyContent) {
            error_log('OpenRouter response missing content: ' . $result);
            Response::error('No story content received', 502);
        }

        // Store story
        $stmt = $db->prepare(
            "INSERT INTO stories (project_id, title, theme, age_group, content, outline, layout_type, layout_options) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $stmt->execute([
            $data['projectId'],
            $data['title'],
            $theme !== '' ? $theme : null,
            $ageGroup !== '' ? $ageGroup : null,
            $storyContent,
            json_encode($data['outline'] ?? []),
            $data['layout']['type'] ?? 'single-page',
            json_encode($data['layout'] ?? [])
        ]);
        $newStoryId = $db->lastInsertId();

        Response::success([
            'id' => $newStoryId,
            'content' => $storyContent
        ], 'Story created and generated successfully');
        break;
    
    case 'PUT':
        if (!$storyId) {
            Response::error('Story ID is required', 400);
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Verify ownership
        $stmt = $db->prepare("
            SELECT s.id FROM stories s
            JOIN projects p ON p.id = s.project_id
            WHERE s.id = ? AND p.user_id = ?
        ");
        $stmt->execute([$storyId, $userId]);
        if (!$stmt->fetch()) {
            Response::forbidden('Access denied');
        }
        
        $updates = [];
        $params = [];
        
        if (isset($data['title'])) {
            $updates[] = "title = ?";
            $params[] = $data['title'];
        }
        if (isset($data['content'])) {
            $updates[] = "content = ?";
            $params[] = $data['content'];
        }
        if (isset($data['outline'])) {
            $updates[] = "outline = ?";
            $params[] = json_encode($data['outline']);
        }
        if (isset($data['layout'])) {
            $updates[] = "layout_type = ?";
            $updates[] = "layout_options = ?";
            $params[] = $data['layout']['type'] ?? 'single-page';
            $params[] = json_encode($data['layout']);
        }
        
        if (!empty($updates)) {
            $params[] = $storyId;
            $sql = "UPDATE stories SET " . implode(', ', $updates) . " WHERE id = ?";
            $stmt = $db->prepare($sql);
            $stmt->execute($params);
        }
        
        // Handle concepts update
        if (isset($data['concepts'])) {
            // Delete existing concepts
            $stmt = $db->prepare("DELETE FROM story_concepts WHERE story_id = ?");
            $stmt->execute([$storyId]);
            
            // Insert new concepts
            $stmt = $db->prepare("
                INSERT INTO story_concepts (story_id, concept_type, concept_id, name, description, metadata)
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            
            foreach (['characters', 'scenes', 'objects'] as $type) {
                if (!empty($data['concepts'][$type])) {
                    foreach ($data['concepts'][$type] as $concept) {
                        $stmt->execute([
                            $storyId,
                            rtrim($type, 's'), // Remove 's' to get singular
                            $concept['id'],
                            $concept['name'],
                            $concept['description'] ?? null,
                            json_encode($concept['metadata'] ?? [])
                        ]);
                    }
                }
            }
        }
        
        // Handle images update
        if (isset($data['images'])) {
            // Delete existing images
            $stmt = $db->prepare("DELETE FROM concept_images WHERE story_id = ?");
            $stmt->execute([$storyId]);
            
            // Insert new images
            $stmt = $db->prepare("
                INSERT INTO concept_images (story_id, concept_type, concept_id, image_url, is_selected, metadata)
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            
            foreach ($data['images'] as $key => $urls) {
                list($type, $conceptId) = explode('.', $key);
                
                foreach ($urls as $imageData) {
                    $isSelected = isset($data['selectedImages'][$key]) && 
                                 $data['selectedImages'][$key] === $imageData['url'];
                    
                    $stmt->execute([
                        $storyId,
                        rtrim($type, 's'),
                        $conceptId,
                        $imageData['url'],
                        $isSelected ? 1 : 0,
                        json_encode($imageData['metadata'] ?? [])
                    ]);
                }
            }
        }
        
        Response::success(null, 'Story updated successfully');
        break;
    
    case 'DELETE':
        if (!$storyId) {
            Response::error('Story ID is required', 400);
        }
        
        // Verify ownership
        $stmt = $db->prepare("
            SELECT s.id FROM stories s
            JOIN projects p ON p.id = s.project_id
            WHERE s.id = ? AND p.user_id = ?
        ");
        $stmt->execute([$storyId, $userId]);
        if (!$stmt->fetch()) {
            Response::forbidden('Access denied');
        }
        
        $stmt = $db->prepare("DELETE FROM stories WHERE id = ?");
        $stmt->execute([$storyId]);
        
        Response::success(null, 'Story deleted successfully');
        break;
    
    default:
        Response::error('Method not allowed', 405);
}
