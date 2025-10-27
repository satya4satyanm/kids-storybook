# Storybook AI - Backend API

PHP + MySQL backend for Storybook AI application.

## 📋 Requirements

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Apache/Nginx with mod_rewrite enabled
- Composer (optional, for future dependencies)

## 🚀 Setup Instructions

### 1. Database Setup

```bash
# Create database
mysql -u root -p < database/schema.sql

# Or manually:
mysql -u root -p
CREATE DATABASE storybook_ai;
USE storybook_ai;
SOURCE database/schema.sql;
```

### 2. Environment Configuration

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your settings
nano .env
```

Required environment variables:
- `DB_HOST` - MySQL host (default: localhost)
- `DB_NAME` - Database name (default: storybook_ai)
- `DB_USER` - Database username
- `DB_PASS` - Database password
- `OPENROUTER_API_KEY` - Your OpenRouter API key
- `JWT_SECRET` - Random secret for JWT signing

### 3. File Permissions

```bash
# Create uploads directory
mkdir -p uploads
chmod 755 uploads

# Ensure PHP can write to uploads
chown -R www-data:www-data uploads  # Linux/Apache
# or
chown -R _www:_www uploads          # macOS/Apache
```

### 4. Web Server Configuration

#### Apache (.htaccess)

Create `backend/.htaccess`:

```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^api/(.*)$ index.php [QSA,L]
```

#### Nginx

```nginx
location /api {
    try_files $uri $uri/ /backend/index.php?$query_string;
}
```

### 5. Development Server (Quick Start)

```bash
# Start PHP built-in server
cd backend
php -S localhost:8000
```

API will be available at: `http://localhost:8000/api`

## 📡 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/verify` - Verify token

### Projects

- `GET /api/projects` - Get all projects for user
- `GET /api/projects/:id` - Get single project
- `POST /api/projects` - Create new project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Stories

- `GET /api/stories?projectId=X` - Get all stories for project
- `GET /api/stories/:id` - Get single story with concepts and images
- `POST /api/stories` - Create new story
- `PUT /api/stories/:id` - Update story (content, concepts, images, layout)
- `DELETE /api/stories/:id` - Delete story

### Assets

- `GET /api/assets?projectId=X` - Get all assets for project
- `GET /api/assets/:id` - Get single asset
- `POST /api/assets/upload` - Upload file
- `DELETE /api/assets/:id` - Delete asset

### AI (OpenRouter Proxy)

- `POST /api/ai/generate-story` - Generate story ideas
- `POST /api/ai/extract-concepts` - Extract concepts from story text
- `POST /api/ai/generate-images` - Generate images for concepts

## 🔐 Authentication

All endpoints (except `/auth/register` and `/auth/login`) require authentication.

Include the token in the Authorization header:

```
Authorization: Bearer YOUR_TOKEN_HERE
```

## 📝 Request/Response Examples

### Register User

```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "secure123"
  }'
```

Response:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1
  }
}
```

### Create Project

```bash
curl -X POST http://localhost:8000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "My Storybook",
    "description": "A collection of fun stories",
    "targetAge": "5-7",
    "readingLevel": "beginner"
  }'
```

### Generate Story Ideas

```bash
curl -X POST http://localhost:8000/api/ai/generate-story \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "theme": "space adventure",
    "ageGroup": "5-7 years",
    "model": "openai/gpt-4o-mini"
  }'
```

### Update Story with Concepts

```bash
curl -X PUT http://localhost:8000/api/stories/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "content": "Updated story text...",
    "concepts": {
      "characters": [
        {
          "id": "char1",
          "name": "Max the Astronaut",
          "description": "A brave young astronaut in a blue spacesuit"
        }
      ],
      "scenes": [
        {
          "id": "scene1",
          "name": "Rocket Launch",
          "description": "A shiny red rocket on the launch pad"
        }
      ],
      "objects": []
    },
    "images": {
      "characters.char1": [
        {"url": "https://...", "metadata": {}}
      ]
    },
    "selectedImages": {
      "characters.char1": "https://..."
    },
    "layout": {
      "type": "image-left"
    }
  }'
```

## 🗂️ Database Schema

### Key Tables

- `users` - User accounts
- `projects` - Story projects
- `stories` - Individual stories
- `story_concepts` - Characters, scenes, objects extracted from stories
- `concept_images` - Generated images for each concept
- `assets` - Uploaded files
- `sessions` - User authentication sessions

See `database/schema.sql` for full schema.

## 🔒 Security Notes

1. **Never commit `.env` file** - It contains sensitive credentials
2. **Use HTTPS in production** - API key and tokens should be encrypted
3. **Implement rate limiting** - Prevent API abuse
4. **Validate all inputs** - Prevent SQL injection and XSS
5. **Secure file uploads** - Validate file types and sizes
6. **Rotate JWT secrets** - Change JWT_SECRET regularly

## 🐛 Debugging

Enable debug mode in `.env`:

```
APP_DEBUG=true
```

Check error logs:
- PHP errors: Check your PHP error log location
- Application logs: Logged via `error_log()` function

## 📦 Project Structure

```
backend/
├── api/
│   ├── projects.php      # Projects CRUD
│   ├── stories.php       # Stories + concepts CRUD
│   ├── assets.php        # File upload/management
│   ├── ai.php           # OpenRouter proxy
│   └── auth.php         # Authentication
├── config/
│   ├── config.php       # Application config
│   └── database.php     # Database connection
├── database/
│   └── schema.sql       # MySQL schema
├── utils/
│   └── response.php     # Response helpers
├── uploads/             # User uploaded files
├── .env.example         # Environment template
├── .htaccess           # Apache rewrite rules
├── index.php           # Entry point & router
└── README.md           # This file
```

## 🔄 Migration from localStorage

The frontend currently uses localStorage. To migrate to this backend:

1. Update `src/services/openRouter.js` to call `/api/ai/*` endpoints
2. Create `src/services/api.js` for backend communication
3. Update `ProjectContext.js` to fetch/save via API instead of localStorage
4. Add authentication flow in React app
5. Store JWT token in localStorage/sessionStorage

Example API service:

```javascript
// src/services/api.js
const API_BASE = 'http://localhost:8000/api';

export const api = {
  async request(endpoint, options = {}) {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
        ...options.headers
      }
    });
    
    const data = await response.json();
    if (!data.success) throw new Error(data.message);
    return data.data;
  },
  
  projects: {
    list: () => api.request('/projects'),
    get: (id) => api.request(`/projects/${id}`),
    create: (data) => api.request('/projects', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => api.request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => api.request(`/projects/${id}`, { method: 'DELETE' })
  },
  
  // Similar for stories, assets, ai...
};
```

## 📄 License

Part of the Storybook AI project.
