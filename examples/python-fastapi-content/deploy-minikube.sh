#!/bin/bash

# Deploy ${{ values.name }} to Minikube
set -e

echo "🚀 Deploying ${{ values.name }} to Minikube..."

# Check if Minikube is running
if ! minikube status > /dev/null 2>&1; then
    echo "Starting Minikube..."
    minikube start
fi

# Use Minikube's Docker environment
echo "Setting up Docker environment..."
eval $(minikube docker-env)

# Build the Docker image
echo "Building Docker image..."
docker build -t ${{ values.name }}:latest .

# Apply Kubernetes manifests
echo "Applying Kubernetes manifests..."
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/deployment.yaml -n ${{ values.name }}-ns
kubectl apply -f k8s/service.yaml -n ${{ values.name }}-ns

# Wait for deployment to be ready
echo "Waiting for deployment to be ready..."
kubectl wait --for=condition=available --timeout=300s deployment/${{ values.name }} -n ${{ values.name }}-ns

# Get service URL
echo "Getting service URL..."
SERVICE_URL=$(minikube service ${{ values.name }}-service --url -n ${{ values.name }}-ns)

echo "✅ Deployment complete!"
echo "🌐 Service URL: $SERVICE_URL"
echo "📊 Health Check: $SERVICE_URL/health"
echo "📈 Metrics: $SERVICE_URL/metrics"

# Optional: Apply ServiceMonitor if Prometheus Operator is installed
if kubectl get crd servicemonitors.monitoring.coreos.com > /dev/null 2>&1; then
    echo "Applying ServiceMonitor for Prometheus..."
    kubectl apply -f k8s/servicemonitor.yaml -n ${{ values.name }}-ns
else
    echo "⚠️  Prometheus Operator not found. ServiceMonitor not applied."
fi

echo "🎉 ${{ values.name }} is now running on Minikube!"
