#!/bin/bash

# Script to create a GitHub repository for the sample Python API
# This will create a repository that Backstage can connect to for CI/CD

echo "Creating GitHub repository for sample-python-api..."

# Set up repository directory
REPO_DIR="sample-python-api-repo"
mkdir -p $REPO_DIR
cd $REPO_DIR

# Initialize git repository
git init
git branch -M main

# Copy sample API files
cp ../examples/sample-python-api/main.py .
cp -r ../examples/sample-python-api/.github .
cp -r ../examples/sample-python-api/tests .
cp -r ../examples/sample-python-api/docs .
cp ../examples/sample-python-api/mkdocs.yml .

# Create README
cat > README.md << 'EOF'
# Sample Python FastAPI Service

A demonstration Python FastAPI application integrated with Backstage.

## Features

- FastAPI framework
- Health check endpoints
- Metrics for monitoring
- Comprehensive test suite
- CI/CD with GitHub Actions
- Docker support

## Quick Start

```bash
# Install dependencies
pip install fastapi uvicorn

# Run the application
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

- `GET /` - Welcome message
- `GET /health` - Health check
- `GET /metrics` - Application metrics
- `GET /docs` - Interactive API documentation

## Testing

```bash
pip install pytest httpx
pytest tests/
```

## Backstage Integration

This service is registered in Backstage with:
- Component metadata
- TechDocs documentation
- CI/CD workflow monitoring
- Health checks
EOF

# Create requirements.txt
cat > requirements.txt << 'EOF'
fastapi==0.104.1
uvicorn[standard]==0.24.0
pytest==7.4.3
httpx==0.25.2
pytest-cov==4.1.0
EOF

# Create Dockerfile
cat > Dockerfile << 'EOF'
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY main.py .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
EOF

# Create catalog-info.yaml for the repository
cat > catalog-info.yaml << 'EOF'
apiVersion: backstage.io/v1alpha1
kind: Component
metadata:
  name: sample-python-api
  title: Sample Python FastAPI Service
  description: Example Python FastAPI application created from template
  annotations:
    backstage.io/techdocs-ref: dir:.
    github.com/project-slug: SanjaySK43/sample-python-api
    prometheus.io/scrape: 'true'
    prometheus.io/port: '8000'
    prometheus.io/path: '/metrics'
  tags:
    - python
    - fastapi
    - api
    - sample
spec:
  type: service
  lifecycle: experimental
  owner: developers
  system: python-services
  providesApis:
    - sample-python-api-api
---
apiVersion: backstage.io/v1alpha1
kind: API
metadata:
  name: sample-python-api-api
  description: Sample Python FastAPI REST API
spec:
  type: openapi
  lifecycle: experimental
  owner: developers
  system: python-services
  definition: |
    openapi: 3.0.0
    info:
      title: Sample Python API
      description: A demonstration Python FastAPI application
      version: 1.0.0
    paths:
      /:
        get:
          summary: Root endpoint
          responses:
            '200':
              description: Welcome response
      /health:
        get:
          summary: Health check
          responses:
            '200':
              description: Health status
      /metrics:
        get:
          summary: Metrics endpoint
          responses:
            '200':
              description: Application metrics
EOF

# Add all files
git add .
git commit -m "Initial commit: Sample Python FastAPI service with Backstage integration"

echo ""
echo "Repository prepared! To complete the setup:"
echo ""
echo "1. Create a new repository on GitHub:"
echo "   - Go to https://github.com/new"
echo "   - Repository name: sample-python-api"
echo "   - Make it public (for easier Backstage integration)"
echo "   - Don't initialize with README (we already have one)"
echo ""
echo "2. Push the code:"
echo "   git remote add origin https://github.com/SanjaySK43/sample-python-api.git"
echo "   git push -u origin main"
echo ""
echo "3. The GitHub Actions workflow will automatically run on push"
echo "4. Backstage will then be able to display the CI/CD data"
echo ""
echo "Repository files are ready in: $(pwd)"
