# Python FastAPI Template for Backstage

This guide explains how to use the Python FastAPI template in Backstage to create new Python-based applications and services.

## 🚀 Template Overview

The Python FastAPI template provides a complete, production-ready foundation for building modern Python APIs with:

- **FastAPI Framework**: High-performance, modern web framework
- **Automatic Documentation**: Interactive API docs with Swagger UI
- **Database Integration**: Optional SQLAlchemy ORM support
- **Authentication**: Optional JWT authentication
- **Docker Support**: Container-ready deployment
- **CI/CD Pipeline**: GitHub Actions workflow
- **Testing**: Comprehensive test suite with pytest

## 📋 Template Features

### Core Features
- ✅ FastAPI application with health checks
- ✅ CORS middleware configuration
- ✅ Structured logging
- ✅ Docker containerization
- ✅ GitHub Actions CI/CD
- ✅ Comprehensive documentation

### Optional Features
- 🔧 **Database Support**: SQLAlchemy ORM with SQLite
- 🔐 **JWT Authentication**: Secure API endpoints
- 🧪 **Testing Suite**: Unit tests with pytest
- 📊 **API Documentation**: OpenAPI/Swagger integration

## 🛠️ Using the Template

### Step 1: Access the Template

1. Navigate to Backstage: http://localhost:3000
2. Go to **Create** → **Choose a template**
3. Select **Python FastAPI Application**

### Step 2: Configure Your Application

Fill in the template parameters:

#### Basic Information
- **Name**: Unique component name (lowercase, hyphens allowed)
- **Description**: Brief description of your service
- **Repository Location**: GitHub repository URL

#### Application Configuration
- **Port**: Application port (default: 8000)
- **Python Version**: Choose from 3.9, 3.10, 3.11, or 3.12
- **Include Database**: Enable SQLAlchemy database support
- **Include Authentication**: Enable JWT authentication

### Step 3: Generate the Application

1. Click **Review** to verify your configuration
2. Click **Create** to generate the application
3. The template will:
   - Create a new GitHub repository
   - Generate the application code
   - Register the component in Backstage catalog

## 📁 Generated Project Structure

```
your-app-name/
├── main.py                 # Main FastAPI application
├── requirements.txt        # Python dependencies
├── Dockerfile             # Container configuration
├── catalog-info.yaml      # Backstage catalog metadata
├── README.md              # Project documentation
├── .gitignore            # Git ignore rules
├── .github/
│   └── workflows/
│       └── ci.yml        # CI/CD pipeline
└── tests/
    └── test_main.py      # Test suite
```

## 🔧 Development Workflow

### Local Development

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd your-app-name
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application:**
   ```bash
   python main.py
   ```

4. **Access your API:**
   - API: http://localhost:8000
   - Interactive Docs: http://localhost:8000/docs
   - Health Check: http://localhost:8000/health

### Docker Development

1. **Build the image:**
   ```bash
   docker build -t your-app-name .
   ```

2. **Run the container:**
   ```bash
   docker run -p 8000:8000 your-app-name
   ```

## 📊 API Endpoints

### Core Endpoints (Always Available)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Welcome message |
| GET | `/health` | Health check |
| GET | `/docs` | Interactive API documentation |

### Database Endpoints (If Enabled)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/items/` | Create new item |
| GET | `/items/` | List all items |
| GET | `/items/{id}` | Get item by ID |

### Authentication Endpoints (If Enabled)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/protected` | Protected endpoint (requires JWT) |

## 🔐 Authentication Usage

If JWT authentication is enabled:

1. **Obtain a JWT token** (implement your auth logic)
2. **Include in requests:**
   ```bash
   curl -H "Authorization: Bearer <your-jwt-token>" \
        http://localhost:8000/protected
   ```

## 🧪 Testing

Run the test suite:

```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest -v
```

## 🚀 Deployment Options

### Container Deployment
- Use the included Dockerfile
- Deploy to Kubernetes, Docker Swarm, or container platforms

### Cloud Platforms
- **AWS**: ECS, Lambda, Elastic Beanstalk
- **GCP**: Cloud Run, App Engine, GKE
- **Azure**: Container Instances, App Service

### Platform-as-a-Service
- **Heroku**: Add `Procfile` with `web: python main.py`
- **Railway**: Direct deployment from GitHub
- **Render**: Automatic deployment from repository

## 🔄 Reusing the Template

### Creating Multiple Services

1. **Use the template multiple times** with different configurations
2. **Customize for different use cases:**
   - Microservices with database
   - Simple APIs without database
   - Authenticated services
   - Public APIs

### Template Customization

To modify the template for your organization:

1. **Edit template files** in `/templates/python-app/`
2. **Update skeleton files** in `/templates/python-app/skeleton/`
3. **Modify template.yaml** to add/remove parameters
4. **Restart Backstage** to reload changes

## 📚 Backstage Integration

### Catalog Features

The generated applications include:

- **Component Registration**: Automatic catalog entry
- **API Documentation**: OpenAPI spec integration
- **System Grouping**: Part of `python-services` system
- **Ownership**: Assigned to `developers` group

### Monitoring & Observability

- **Health Checks**: Built-in `/health` endpoint
- **Logging**: Structured logging with Python logging
- **Metrics**: Ready for Prometheus integration

## 🛠️ Customization Examples

### Adding New Dependencies

1. **Update requirements.txt:**
   ```
   fastapi==0.104.1
   uvicorn[standard]==0.24.0
   redis==5.0.1  # Add new dependency
   ```

2. **Update main.py:**
   ```python
   import redis
   
   # Add Redis connection
   redis_client = redis.Redis(host='localhost', port=6379, db=0)
   ```

### Adding New Endpoints

```python
@app.get("/custom-endpoint")
async def custom_endpoint():
    return {"message": "Custom functionality"}
```

### Environment Configuration

```python
import os
from pydantic import BaseSettings

class Settings(BaseSettings):
    database_url: str = "sqlite:///./app.db"
    secret_key: str = "your-secret-key"
    
    class Config:
        env_file = ".env"

settings = Settings()
```

## 🔍 Troubleshooting

### Common Issues

1. **Port conflicts**: Change port in template configuration
2. **Database errors**: Ensure SQLite permissions
3. **Authentication issues**: Verify JWT secret key
4. **Docker build fails**: Check Python version compatibility

### Getting Help

- **Backstage Docs**: https://backstage.io/docs
- **FastAPI Docs**: https://fastapi.tiangolo.com
- **Template Issues**: Check Backstage catalog for component details

## 📈 Next Steps

After creating your Python application:

1. **Customize the business logic** for your use case
2. **Add environment-specific configuration**
3. **Implement proper authentication** if needed
4. **Set up monitoring and logging**
5. **Configure CI/CD** for your deployment environment
6. **Add integration tests**
7. **Document your API** with additional OpenAPI details

---

**Template Status**: ✅ Ready for Production Use  
**Last Updated**: September 17, 2025  
**Backstage Version**: Compatible with latest Backstage releases
