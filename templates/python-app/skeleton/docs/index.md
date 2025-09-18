# {{ values.name }}

{{ values.description }}

## Overview

This is a Python FastAPI application created using the Backstage Python template. It provides a modern, fast, and scalable web API framework with automatic interactive API documentation.

## Features

- **FastAPI Framework**: High-performance web framework for building APIs
- **Automatic Documentation**: Interactive API docs with Swagger UI and ReDoc
- **Health Checks**: Built-in health monitoring endpoints
- **Docker Support**: Containerized deployment ready
- **Testing**: Comprehensive test suite with pytest
- **CI/CD**: GitHub Actions workflow for automated testing and deployment

{% if values.database %}
- **Database Integration**: SQLAlchemy ORM with PostgreSQL support
{% endif %}

{% if values.auth %}
- **JWT Authentication**: Secure token-based authentication system
{% endif %}

## Quick Start

### Prerequisites

- Python {{ values.python_version }}
- pip (Python package manager)
- Docker (optional, for containerized deployment)

### Installation

1. Clone the repository:
```bash
git clone {{ values.repoUrl }}
cd {{ values.name }}
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

### Running the Application

Start the development server:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port {{ values.port }}
```

The application will be available at:
- API: http://localhost:{{ values.port }}
- Interactive API docs: http://localhost:{{ values.port }}/docs
- Alternative docs: http://localhost:{{ values.port }}/redoc

## API Endpoints

### Health Check
- `GET /health` - Returns application health status
- `GET /` - Root endpoint with welcome message

{% if values.database %}
### Database
- `GET /items` - List all items
- `POST /items` - Create a new item
- `GET /items/{item_id}` - Get item by ID
- `PUT /items/{item_id}` - Update item by ID
- `DELETE /items/{item_id}` - Delete item by ID
{% endif %}

{% if values.auth %}
### Authentication
- `POST /auth/login` - User login (returns JWT token)
- `POST /auth/register` - User registration
- `GET /auth/me` - Get current user profile (requires authentication)
{% endif %}

## Development

### Project Structure

```
{{ values.name }}/
├── main.py              # FastAPI application entry point
├── requirements.txt     # Python dependencies
├── Dockerfile          # Docker configuration
├── catalog-info.yaml   # Backstage catalog metadata
├── tests/              # Test suite
│   └── test_main.py    # Main application tests
├── .github/            # GitHub Actions workflows
│   └── workflows/
│       └── ci.yml      # CI/CD pipeline
└── docs/               # Documentation
    └── index.md        # This file
```

### Running Tests

Execute the test suite:
```bash
pytest tests/ -v
```

### Code Quality

The project includes automated code quality checks:
- **pytest**: Unit and integration testing
- **GitHub Actions**: Automated CI/CD pipeline

## Deployment

### Docker Deployment

1. Build the Docker image:
```bash
docker build -t {{ values.name }} .
```

2. Run the container:
```bash
docker run -p {{ values.port }}:{{ values.port }} {{ values.name }}
```

### Production Considerations

{% if values.database %}
- Configure database connection strings via environment variables
- Set up database migrations and backups
{% endif %}

{% if values.auth %}
- Generate secure JWT secret keys
- Configure authentication providers
{% endif %}

- Set up monitoring and logging
- Configure reverse proxy (nginx, traefik)
- Enable HTTPS/TLS certificates
- Set up health checks and auto-scaling

## Configuration

The application can be configured using environment variables:

- `PORT`: Application port (default: {{ values.port }})
- `HOST`: Application host (default: 0.0.0.0)
- `DEBUG`: Enable debug mode (default: False)

{% if values.database %}
- `DATABASE_URL`: Database connection string
{% endif %}

{% if values.auth %}
- `JWT_SECRET_KEY`: Secret key for JWT token signing
- `JWT_ALGORITHM`: JWT algorithm (default: HS256)
- `JWT_EXPIRATION_HOURS`: Token expiration time (default: 24)
{% endif %}

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

## Support

For questions and support:
- Check the [FastAPI documentation](https://fastapi.tiangolo.com/)
- Review the API documentation at `/docs` endpoint
- Create an issue in the repository

## License

This project is licensed under the MIT License.
