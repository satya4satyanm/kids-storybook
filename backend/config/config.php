<?php
/**
 * Storybook AI - Configuration File
 */

// Lightweight .env loader (avoid composer dependency for now)
// Only load if OPENROUTER_API_KEY not already in environment
if (!getenv('OPENROUTER_API_KEY')) {
    $envPath = __DIR__ . '/../.env';
    if (file_exists($envPath)) {
        $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, '#')) continue;
            if (!str_contains($line, '=')) continue;
            list($k, $v) = explode('=', $line, 2);
            $k = trim($k);
            $v = trim($v);
            // Strip optional surrounding quotes
            if ((str_starts_with($v, '"') && str_ends_with($v, '"')) || (str_starts_with($v, "'") && str_ends_with($v, "'"))) {
                $v = substr($v, 1, -1);
            }
            if ($k && $v !== '' && !getenv($k)) {
                putenv("$k=$v");
                $_ENV[$k] = $v;
                $_SERVER[$k] = $v;
            }
        }
        if (!getenv('OPENROUTER_API_KEY')) {
            error_log('WARNING: OPENROUTER_API_KEY still not set after .env load');
        }
    } else {
        error_log('WARNING: .env file not found at ' . $envPath);
    }
}

return [
    'database' => [
        'host' => getenv('DB_HOST') ?: 'localhost',
        'database' => getenv('DB_NAME') ?: 'storybook_ai',
        'username' => getenv('DB_USER') ?: 'satya',
        'password' => getenv('DB_PASS') ?: ''
    ],
    
    'openrouter' => [
        'api_key' => getenv('OPENROUTER_API_KEY'),
        'base_url' => 'https://openrouter.ai/api/v1',
        'default_model' => 'deepseek/deepseek-chat-v3.1:free'
    ],
    
    'jwt' => [
        'secret' => getenv('JWT_SECRET') ?: 'CHANGE_THIS_IN_PRODUCTION',
        'expiry' => 86400 // 24 hours
    ],
    
    'cors' => [
        'allowed_origins' => ['http://localhost:3000','http://localhost:3001'],
        'allowed_methods' => ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        'allowed_headers' => ['Content-Type', 'Authorization']
    ],
    
    'upload' => [
        'max_size' => 10485760, // 10MB
        'allowed_types' => ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        'upload_dir' => __DIR__ . '/../uploads/'
    ]
];
