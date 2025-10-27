<?php
/**
 * Storybook AI - AI/OpenRouter Proxy API
 * Securely proxies requests to OpenRouter API
 */

require_once __DIR__ . '/../utils/response.php';

$config = require __DIR__ . '/../config/config.php';
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if ($method !== 'POST') {
    Response::error('Method not allowed', 405);
}

// Get API key from config
$apiKey = $config['openrouter']['api_key'];
if (empty($apiKey)) {
    Response::serverError('OpenRouter API key not configured');
}

$data = json_decode(file_get_contents('php://input'), true);

// Route to appropriate handler
if (strpos($path, '/ai/generate-story') !== false) {
    generateStoryIdeas($apiKey, $config, $data);
} elseif (strpos($path, '/ai/extract-concepts') !== false) {
    extractConcepts($apiKey, $config, $data);
} elseif (strpos($path, '/ai/generate-images') !== false) {
    generateImages($apiKey, $config, $data);
} else {
    Response::notFound('AI endpoint not found');
}

/**
 * Generate story ideas
 */
function generateStoryIdeas($apiKey, $config, $data) {
    $theme = $data['theme'] ?? '';
    $ageGroup = $data['ageGroup'] ?? '';
    $customPrompt = $data['customPrompt'] ?? '';
    $model = $data['model'] ?? $config['openrouter']['default_model'];
    
    $systemPrompt = "You are a creative children's story writer. Generate engaging story ideas suitable for kids.";
    
    $userPrompt = "Create 3 unique story ideas";
    if ($theme) $userPrompt .= " about {$theme}";
    if ($ageGroup) $userPrompt .= " for {$ageGroup}";
    if ($customPrompt) $userPrompt .= ". Additional requirements: {$customPrompt}";
    
    $userPrompt .= "\n\nFor each story, provide:\n1. Title (engaging and age-appropriate)\n2. Summary (2-3 sentences)\n3. Outline (3-5 key plot points)\n\nFormat as JSON array: [{\"title\": \"\", \"summary\": \"\", \"outline\": [\"\"]}]";
    
    $response = makeOpenRouterRequest($apiKey, $config['openrouter']['base_url'], [
        'model' => $model,
        'messages' => [
            ['role' => 'system', 'content' => $systemPrompt],
            ['role' => 'user', 'content' => $userPrompt]
        ]
    ]);
    
    if (!$response['success']) {
        Response::error($response['error'], 500);
    }
    
    $content = $response['data']['choices'][0]['message']['content'] ?? '';
    
    // Try to extract JSON from response
    preg_match('/\[.*\]/s', $content, $matches);
    $ideas = $matches[0] ?? '[]';
    
    Response::success(json_decode($ideas, true));
}

/**
 * Extract story concepts
 */
function extractConcepts($apiKey, $config, $data) {
    $storyText = $data['storyText'] ?? '';
    $model = $data['model'] ?? $config['openrouter']['default_model'];
    
    if (empty($storyText)) {
        Response::error('Story text is required', 400);
    }
    
    $systemPrompt = "You are an expert at analyzing stories and extracting key visual concepts for illustration.";
    
    $userPrompt = "Analyze this story and extract key concepts:\n\n{$storyText}\n\n";
    $userPrompt .= "Return ONLY valid JSON (no markdown, no explanation) in this exact format:\n";
    $userPrompt .= "{\n";
    $userPrompt .= "  \"characters\": [{\"id\": \"character1\", \"name\": \"Character Name\", \"description\": \"Brief visual description\"}],\n";
    $userPrompt .= "  \"scenes\": [{\"id\": \"scene1\", \"name\": \"Scene Name\", \"description\": \"Setting description\"}],\n";
    $userPrompt .= "  \"objects\": [{\"id\": \"object1\", \"name\": \"Object Name\", \"description\": \"Object description\"}]\n";
    $userPrompt .= "}";
    
    $response = makeOpenRouterRequest($apiKey, $config['openrouter']['base_url'], [
        'model' => $model,
        'messages' => [
            ['role' => 'system', 'content' => $systemPrompt],
            ['role' => 'user', 'content' => $userPrompt]
        ]
    ]);
    
    if (!$response['success']) {
        Response::error($response['error'], 500);
    }
    
    $content = $response['data']['choices'][0]['message']['content'] ?? '';
    
    // Clean markdown formatting
    $content = preg_replace('/```json\s*|\s*```/', '', $content);
    $content = trim($content);
    
    $concepts = json_decode($content, true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        Response::error('Failed to parse concepts: ' . json_last_error_msg(), 500);
    }
    
    Response::success($concepts);
}

/**
 * Generate images
 */
function generateImages($apiKey, $config, $data) {
    $prompt = $data['prompt'] ?? '';
    $size = $data['size'] ?? '512x512';
    $n = min((int)($data['n'] ?? 1), 4); // Max 4 images
    $model = $data['model'] ?? 'openai/dall-e-3';
    
    if (empty($prompt)) {
        Response::error('Prompt is required', 400);
    }
    
    $response = makeOpenRouterRequest($apiKey, $config['openrouter']['base_url'], [
        'prompt' => $prompt,
        'model' => $model,
        'n' => $n,
        'size' => $size
    ], '/images/generations');
    
    if (!$response['success']) {
        Response::error($response['error'], 500);
    }
    
    Response::success($response['data']['data'] ?? []);
}

/**
 * Make request to OpenRouter API
 */
function makeOpenRouterRequest($apiKey, $baseUrl, $payload, $endpoint = '/chat/completions') {
    $url = $baseUrl . $endpoint;
    
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $apiKey,
            'HTTP-Referer: https://storybook-ai.app',
            'X-Title: Storybook AI'
        ]
    ]);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    
    if ($error) {
        return ['success' => false, 'error' => 'cURL error: ' . $error];
    }
    
    $decoded = json_decode($response, true);
    
    if ($httpCode !== 200) {
        $errorMsg = $decoded['error']['message'] ?? 'Unknown error';
        return ['success' => false, 'error' => "OpenRouter API error: {$errorMsg}"];
    }
    
    return ['success' => true, 'data' => $decoded];
}
