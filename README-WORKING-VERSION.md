# Backstage Working Version - MicroK8s Integration

This is a working backup of the Backstage developer portal with fully functional MicroK8s integration and API documentation.

## Features Working

### ✅ MicroK8s Integration
- Real-time Kubernetes data display
- Live deployments, pods, and services information
- CORS proxy server for browser access to kubectl API
- No mock data - only real cluster data

### ✅ API Documentation
- Interactive OpenAPI documentation in API tab
- Complete FastAPI endpoint documentation
- Request/response schemas with examples
- Try-it-out functionality

## Required Services

To run this working version, you need these services running:

### 1. kubectl proxy
```bash
kubectl proxy --port=8001 --accept-hosts='.*' --address='0.0.0.0' &
```

### 2. CORS Proxy Server
```bash
python3 k8s-cors-proxy.py &
```

### 3. Backstage Application
```bash
yarn start
```

## Key Files Modified

- `packages/app/src/components/catalog/EntityPage.tsx` - MicroK8s tab with real data fetching
- `k8s-cors-proxy.py` - CORS proxy server for Kubernetes API access
- `examples/entities.yaml` - API entity with OpenAPI specification
- `examples/openapi-spec.json` - Complete OpenAPI spec for FastAPI service
- `app-config.yaml` - Proxy configuration for Kubernetes API

## Architecture

```
Browser (localhost:3000) 
    ↓
CORS Proxy (localhost:8002) 
    ↓
kubectl proxy (localhost:8001) 
    ↓
MicroK8s Cluster
```

## Working URLs

- Backstage: http://localhost:3000
- Component Overview: http://localhost:3000/catalog/default/component/sample-python-api
- MicroK8s Tab: http://localhost:3000/catalog/default/component/sample-python-api/microk8s
- API Tab: http://localhost:3000/catalog/default/component/sample-python-api/api

## Backup Created

Date: 2025-09-18
Status: Fully functional MicroK8s integration and API documentation
