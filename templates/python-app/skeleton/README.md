# ${{ values.component_id | title }}

${{ values.description }}

## Features

- **FastAPI Framework**: Modern, fast web framework for building APIs
- **Automatic Documentation**: Interactive API docs at `/docs`
- **Health Checks**: Built-in health monitoring endpoint
{% if values.include_database %}
- **Database Integration**: SQLAlchemy ORM with SQLite database
{% endif %}
{% if values.include_auth %}
- **JWT Authentication**: Secure API endpoints with JWT tokens
{% endif %}
- **Docker Support**: Containerized deployment ready
- **CORS Enabled**: Cross-origin resource sharing configured

## Quick Start

### Local Development

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the application:**
   ```bash
   python main.py
   ```

3. **Access the API:**
   - API: http://localhost:${{ values.port }}
   - Interactive Docs: http://localhost:${{ values.port }}/docs
   - Health Check: http://localhost:${{ values.port }}/health

### Docker Deployment

1. **Build the image:**
   ```bash
   docker build -t ${{ values.component_id }} .
   ```

2. **Run the container:**
   ```bash
   docker run -p ${{ values.port }}:${{ values.port }} ${{ values.component_id }}
   ```

## API Endpoints

### Core Endpoints

- `GET /` - Welcome message
- `GET /health` - Health check endpoint

{% if values.include_database %}
### Database Endpoints

- `POST /items/` - Create a new item
- `GET /items/` - List all items
- `GET /items/{item_id}` - Get item by ID
{% endif %}

{% if values.include_auth %}
### Authentication

- `GET /protected` - Protected endpoint (requires JWT token)

To access protected endpoints, include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```
{% endif %}

## Development

### Project Structure

```
${{ values.component_id }}/
├── main.py              # Main application file
├── requirements.txt     # Python dependencies
├── Dockerfile          # Container configuration
├── catalog-info.yaml   # Backstage catalog metadata
└── README.md           # This file
```

### Configuration

- **Port**: ${{ values.port }}
- **Python Version**: ${{ values.python_version }}
{% if values.include_database %}
- **Database**: SQLite (app.db)
{% endif %}

### Testing

Run the application and test endpoints:

```bash
# Health check
curl http://localhost:${{ values.port }}/health

# Root endpoint
curl http://localhost:${{ values.port }}/

{% if values.include_database %}
# Create an item
curl -X POST "http://localhost:${{ values.port }}/items/" \
     -H "Content-Type: application/json" \
     -d '{"name": "Test Item", "description": "A test item"}'

# Get all items
curl http://localhost:${{ values.port }}/items/
{% endif %}
```

## Deployment

This application is ready for deployment on various platforms:

- **Docker**: Use the included Dockerfile
- **Kubernetes**: Deploy using standard Kubernetes manifests
- **Cloud Platforms**: Compatible with AWS, GCP, Azure
- **Heroku**: Add a `Procfile` for Heroku deployment

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
