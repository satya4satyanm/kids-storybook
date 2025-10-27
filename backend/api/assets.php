<?php
/**
 * Storybook AI - Assets API
 * Handles file uploads and asset management
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

$db = Database::getInstance()->getConnection();
$config = require __DIR__ . '/../config/config.php';
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Extract asset ID from path if present
preg_match('#/api/assets/(\d+)#', $path, $matches);
$assetId = $matches[1] ?? null;

// TODO: Add authentication middleware
$userId = 1; // Hardcoded for now

switch ($method) {
    case 'GET':
        if ($assetId) {
            // Get single asset
            $stmt = $db->prepare("
                SELECT a.* 
                FROM assets a
                JOIN projects p ON p.id = a.project_id
                WHERE a.id = ? AND p.user_id = ?
            ");
            $stmt->execute([$assetId, $userId]);
            $asset = $stmt->fetch();
            
            if (!$asset) {
                Response::notFound('Asset not found');
            }
            
            $asset['metadata'] = json_decode($asset['metadata'], true);
            Response::success($asset);
        } else {
            // Get all assets for a project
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
                SELECT id, asset_type, filename, file_path, file_size, mime_type, 
                       source, prompt, metadata, created_at
                FROM assets
                WHERE project_id = ?
                ORDER BY created_at DESC
            ");
            $stmt->execute([$projectId]);
            $assets = $stmt->fetchAll();
            
            foreach ($assets as &$asset) {
                $asset['metadata'] = json_decode($asset['metadata'], true);
            }
            
            Response::success($assets);
        }
        break;
    
    case 'POST':
        // Handle file upload
        if (strpos($path, '/upload') !== false) {
            $projectId = $_POST['projectId'] ?? null;
            
            if (!$projectId) {
                Response::error('Project ID is required', 400);
            }
            
            // Verify project ownership
            $stmt = $db->prepare("SELECT id FROM projects WHERE id = ? AND user_id = ?");
            $stmt->execute([$projectId, $userId]);
            if (!$stmt->fetch()) {
                Response::forbidden('Access denied');
            }
            
            if (empty($_FILES['file'])) {
                Response::error('No file uploaded', 400);
            }
            
            $file = $_FILES['file'];
            
            // Validate file
            if ($file['error'] !== UPLOAD_ERR_OK) {
                Response::error('File upload error', 400);
            }
            
            if ($file['size'] > $config['upload']['max_size']) {
                Response::error('File too large (max 10MB)', 400);
            }
            
            $finfo = finfo_open(FILEINFO_MIME_TYPE);
            $mimeType = finfo_file($finfo, $file['tmp_name']);
            finfo_close($finfo);
            
            if (!in_array($mimeType, $config['upload']['allowed_types'])) {
                Response::error('Invalid file type', 400);
            }
            
            // Create upload directory if it doesn't exist
            $uploadDir = $config['upload']['upload_dir'] . $projectId . '/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }
            
            // Generate unique filename
            $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
            $filename = uniqid() . '_' . time() . '.' . $extension;
            $filePath = $uploadDir . $filename;
            
            if (!move_uploaded_file($file['tmp_name'], $filePath)) {
                Response::serverError('Failed to save file');
            }
            
            // Save to database
            $stmt = $db->prepare("
                INSERT INTO assets (project_id, asset_type, filename, file_path, file_size, mime_type, source, metadata)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ");
            
            $stmt->execute([
                $projectId,
                'image',
                $file['name'],
                $filePath,
                $file['size'],
                $mimeType,
                $_POST['source'] ?? 'upload',
                json_encode(['original_name' => $file['name']])
            ]);
            
            $assetId = $db->lastInsertId();
            
            Response::success([
                'id' => $assetId,
                'filename' => $file['name'],
                'url' => '/uploads/' . $projectId . '/' . $filename
            ], 'File uploaded successfully');
        } else {
            Response::notFound('Endpoint not found');
        }
        break;
    
    case 'DELETE':
        if (!$assetId) {
            Response::error('Asset ID is required', 400);
        }
        
        // Get asset and verify ownership
        $stmt = $db->prepare("
            SELECT a.file_path 
            FROM assets a
            JOIN projects p ON p.id = a.project_id
            WHERE a.id = ? AND p.user_id = ?
        ");
        $stmt->execute([$assetId, $userId]);
        $asset = $stmt->fetch();
        
        if (!$asset) {
            Response::forbidden('Access denied');
        }
        
        // Delete file
        if (file_exists($asset['file_path'])) {
            unlink($asset['file_path']);
        }
        
        // Delete from database
        $stmt = $db->prepare("DELETE FROM assets WHERE id = ?");
        $stmt->execute([$assetId]);
        
        Response::success(null, 'Asset deleted successfully');
        break;
    
    default:
        Response::error('Method not allowed', 405);
}
