# Quick Start: Backend Setup

## Prerequisites Check

```bash
# Check PHP version (need 7.4+)
php -v

# Check MySQL
mysql --version

# Check if composer is installed (optional for now)
composer --version
```

## 1-Minute Setup

### Step 1: Create Database

```bash
# Navigate to project
cd /Users/Umishs4/Downloads/ecl/kids-storybook/backend

# Create database and tables
mysql -u root -p < database/schema.sql
# Enter your MySQL password when prompted
```

**Alternative** (if you prefer MySQL Workbench):
1. Open MySQL Workbench
2. Run `database/schema.sql` script

### Step 2: Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit with your settings
nano .env
```

**Required changes in .env:**
```env
DB_HOST=localhost
DB_NAME=storybook_ai
DB_USER=root                           # Your MySQL username
DB_PASS=your_mysql_password            # Your MySQL password

OPENROUTER_API_KEY=sk-or-v1-YOUR-KEY   # Your OpenRouter API key

JWT_SECRET=$(openssl rand -base64 32)  # Generate random secret
```

### Step 3: Start Server

```bash
# From backend directory
php -S localhost:8000
```

You should see:
```
PHP 8.x Development Server (http://localhost:8000) started
```

### Step 4: Test It Works

Open new terminal:

```bash
# Test health endpoint
curl http://localhost:8000/api/health

# Expected response:
# {"success":true,"message":"Success","data":{"status":"healthy","timestamp":1234567890}}
```

## First API Requests

### 1. Register a User

```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "demo",
    "email": "demo@example.com",
    "password": "demo1234"
  }'
```

### 2. Login and Get Token

```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "demo",
    "password": "demo1234"
  }'
```

**Save the token from response!** You'll need it for all other requests.

### 3. Create a Project

```bash
# Replace YOUR_TOKEN_HERE with token from login
TOKEN="paste_your_token_here"

curl -X POST http://localhost:8000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "My First Storybook",
    "description": "A magical adventure",
    "targetAge": "5-7",
    "readingLevel": "beginner"
  }'
```

### 4. Generate Story Ideas (AI)

```bash
curl -X POST http://localhost:8000/api/ai/generate-story \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "theme": "space adventure",
    "ageGroup": "5-7 years",
    "model": "openai/gpt-4o-mini"
  }'
```

## Troubleshooting

### Database Connection Failed

```bash
# Test MySQL connection
mysql -u root -p -e "SHOW DATABASES;"

# Check if storybook_ai database exists
mysql -u root -p -e "USE storybook_ai; SHOW TABLES;"
```

If database doesn't exist:
```bash
mysql -u root -p -e "CREATE DATABASE storybook_ai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p storybook_ai < database/schema.sql
```

### OpenRouter API Key Invalid

- Get your key from: https://openrouter.ai/keys
- Make sure it starts with `sk-or-v1-`
- Update `.env` file

### CORS Errors (when testing with React)

Edit `backend/config/config.php`:

```php
'cors' => [
    'allowed_origins' => [
        'http://localhost:3000',  // React dev server
        'http://localhost:3001'   // Add more if needed
    ],
    // ...
]
```

### File Upload Fails

```bash
# Check uploads directory exists and is writable
ls -la uploads/

# If not, create it
mkdir -p uploads
chmod 755 uploads

# macOS/Apache
sudo chown -R _www:_www uploads

# Linux/Apache
sudo chown -R www-data:www-data uploads
```

## Testing with Postman/Insomnia

Import this base configuration:

**Base URL:** `http://localhost:8000/api`

**Headers for authenticated requests:**
```
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN
```

**Sample requests:**

1. **Login** → Save token to environment variable
2. **GET /projects** → List projects
3. **POST /projects** → Create project
4. **POST /ai/generate-story** → Test AI integration

## Next Steps

1. ✅ Backend is running
2. → Update React frontend to use backend (see `IMPLEMENTATION.md`)
3. → Replace `localStorage` with API calls
4. → Add authentication UI to React app
5. → Deploy to production server

## Production Deployment

See `README.md` for:
- Apache/Nginx configuration
- HTTPS setup
- Security hardening
- Rate limiting
- Performance optimization

---

**Need help?** Check:
- `README.md` - Full documentation
- `IMPLEMENTATION.md` - Implementation details and frontend integration
- `database/schema.sql` - Database structure
