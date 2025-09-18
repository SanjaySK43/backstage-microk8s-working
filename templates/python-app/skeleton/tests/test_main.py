"""
Tests for the ${{ values.component_id }} application
"""

import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_check():
    """Test the health check endpoint"""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "${{ values.component_id }}"
    assert data["version"] == "1.0.0"

def test_root_endpoint():
    """Test the root endpoint"""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "message" in data
    assert "${{ values.component_id | title }}" in data["message"]

{% if values.include_database %}
def test_create_item():
    """Test creating a new item"""
    item_data = {
        "name": "Test Item",
        "description": "A test item for testing"
    }
    response = client.post("/items/", json=item_data)
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == item_data["name"]
    assert data["description"] == item_data["description"]
    assert "id" in data

def test_read_items():
    """Test reading all items"""
    response = client.get("/items/")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)

def test_read_nonexistent_item():
    """Test reading a non-existent item"""
    response = client.get("/items/99999")
    assert response.status_code == 404
{% endif %}

{% if values.include_auth %}
def test_protected_route_without_token():
    """Test accessing protected route without token"""
    response = client.get("/protected")
    assert response.status_code == 403

def test_protected_route_with_invalid_token():
    """Test accessing protected route with invalid token"""
    headers = {"Authorization": "Bearer invalid-token"}
    response = client.get("/protected", headers=headers)
    assert response.status_code == 401
{% endif %}
