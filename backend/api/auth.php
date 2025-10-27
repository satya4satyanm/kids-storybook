<?php
/**
 * Storybook AI - Authentication API
 * Handles user registration, login, and session management
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

$db = Database::getInstance()->getConnection();
$config = require __DIR__ . '/../config/config.php';
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if ($method !== 'POST') {
    Response::error('Method not allowed', 405);
}

// Route to appropriate handler
if (strpos($path, '/auth/register') !== false) {
    register($db);
} elseif (strpos($path, '/auth/login') !== false) {
    login($db, $config);
} elseif (strpos($path, '/auth/logout') !== false) {
    logout($db);
} elseif (strpos($path, '/auth/verify') !== false) {
    verifyToken($db, $config);
} else {
    Response::notFound('Auth endpoint not found');
}

/**
 * Register new user
 */
function register($db) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['username']) || empty($data['email']) || empty($data['password'])) {
        Response::error('Username, email, and password are required', 400);
    }
    
    // Validate email
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        Response::error('Invalid email format', 400);
    }
    
    // Validate password (min 8 characters)
    if (strlen($data['password']) < 8) {
        Response::error('Password must be at least 8 characters', 400);
    }
    
    // Check if username or email already exists
    $stmt = $db->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
    $stmt->execute([$data['username'], $data['email']]);
    if ($stmt->fetch()) {
        Response::error('Username or email already exists', 409);
    }
    
    // Hash password
    $passwordHash = password_hash($data['password'], PASSWORD_BCRYPT);
    
    // Insert user
    $stmt = $db->prepare("
        INSERT INTO users (username, email, password_hash)
        VALUES (?, ?, ?)
    ");
    
    try {
        $stmt->execute([$data['username'], $data['email'], $passwordHash]);
        $userId = $db->lastInsertId();
        
        Response::success(['id' => $userId], 'User registered successfully');
    } catch (PDOException $e) {
        Response::serverError('Registration failed');
    }
}

/**
 * Login user
 */
function login($db, $config) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['username']) || empty($data['password'])) {
        Response::error('Username and password are required', 400);
    }
    
    // Get user
    $stmt = $db->prepare("SELECT id, username, email, password_hash FROM users WHERE username = ?");
    $stmt->execute([$data['username']]);
    $user = $stmt->fetch();
    
    if (!$user || !password_verify($data['password'], $user['password_hash'])) {
        Response::error('Invalid credentials', 401);
    }
    
    // Generate token (simple JWT-like token)
    $token = generateToken($user['id'], $config['jwt']['secret']);
    $expiresAt = time() + $config['jwt']['expiry'];
    
    // Save session
    $stmt = $db->prepare("
        INSERT INTO sessions (user_id, token, expires_at)
        VALUES (?, ?, FROM_UNIXTIME(?))
    ");
    $stmt->execute([$user['id'], $token, $expiresAt]);
    
    Response::success([
        'user' => [
            'id' => $user['id'],
            'username' => $user['username'],
            'email' => $user['email']
        ],
        'token' => $token,
        'expiresAt' => $expiresAt
    ], 'Login successful');
}

/**
 * Logout user
 */
function logout($db) {
    $token = getBearerToken();
    
    if (empty($token)) {
        Response::error('No token provided', 400);
    }
    
    $stmt = $db->prepare("DELETE FROM sessions WHERE token = ?");
    $stmt->execute([$token]);
    
    Response::success(null, 'Logout successful');
}

/**
 * Verify token
 */
function verifyToken($db, $config) {
    $token = getBearerToken();
    
    if (empty($token)) {
        Response::unauthorized('No token provided');
    }
    
    $stmt = $db->prepare("
        SELECT u.id, u.username, u.email, s.expires_at
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ? AND s.expires_at > NOW()
    ");
    $stmt->execute([$token]);
    $session = $stmt->fetch();
    
    if (!$session) {
        Response::unauthorized('Invalid or expired token');
    }
    
    Response::success([
        'user' => [
            'id' => $session['id'],
            'username' => $session['username'],
            'email' => $session['email']
        ]
    ]);
}

/**
 * Generate simple token
 */
function generateToken($userId, $secret) {
    $data = [
        'user_id' => $userId,
        'timestamp' => time(),
        'random' => bin2hex(random_bytes(16))
    ];
    
    $payload = base64_encode(json_encode($data));
    $signature = hash_hmac('sha256', $payload, $secret);
    
    return $payload . '.' . $signature;
}

/**
 * Get Bearer token from Authorization header
 */
function getBearerToken() {
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? '';
    
    if (preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
        return $matches[1];
    }
    
    return null;
}
