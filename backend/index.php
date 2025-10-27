<?php
/**
 * Storybook AI - Backend Entry Point
 */

// Load environment variables
if (file_exists(__DIR__ . '/.env')) {
    $lines = file(__DIR__ . '/.env', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        list($key, $value) = explode('=', $line, 2);
        putenv(trim($key) . '=' . trim($value));
    }
}

// Error handling
error_reporting(E_ALL);
ini_set('display_errors', getenv('APP_DEBUG') === 'true' ? 1 : 0);

// Autoload dependencies
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/response.php';

// CORS handling
$config = require __DIR__ . '/config/config.php';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $config['cors']['allowed_origins'])) {
    header("Access-Control-Allow-Origin: $origin");
}
header("Access-Control-Allow-Methods: " . implode(', ', $config['cors']['allowed_methods']));
header("Access-Control-Allow-Headers: " . implode(', ', $config['cors']['allowed_headers']));
header("Access-Control-Allow-Credentials: true");

// Handle preflight OPTIONS requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Simple router
$requestUri = $_SERVER['REQUEST_URI'];
$requestMethod = $_SERVER['REQUEST_METHOD'];

// Remove query string
$path = parse_url($requestUri, PHP_URL_PATH);

// Remove base directory if present (e.g., /storybook-ai)
$path = preg_replace('#^/[^/]+/api#', '', $path);

// Remove /api prefix if present
if (strpos($path, '/api') === 0) {
    $path = substr($path, 4);
}

// Route handlers
try {
    // Health check
    if ($path === '/health' && $requestMethod === 'GET') {
        Response::success(['status' => 'healthy', 'timestamp' => time()]);
    }
    
    // Projects routes
    if (preg_match('#^/projects#', $path)) {
        require_once __DIR__ . '/api/projects.php';
        exit;
    }
    
    // Stories routes
    if (preg_match('#^/stories#', $path)) {
        require_once __DIR__ . '/api/stories.php';
        exit;
    }
    
    // Assets routes
    if (preg_match('#^/assets#', $path)) {
        require_once __DIR__ . '/api/assets.php';
        exit;
    }
    
    // AI/OpenRouter proxy routes
    if (preg_match('#^/ai#', $path)) {
        require_once __DIR__ . '/api/ai.php';
        exit;
    }
    
    // Auth routes
    if (preg_match('#^/auth#', $path)) {
        require_once __DIR__ . '/api/auth.php';
        exit;
    }
    
    // 404 - Route not found
    Response::notFound('Endpoint not found');
    
} catch (Exception $e) {
    error_log("API Error: " . $e->getMessage());
    Response::serverError(
        getenv('APP_DEBUG') === 'true' ? $e->getMessage() : 'Internal server error'
    );
}
