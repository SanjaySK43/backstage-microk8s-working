#!/bin/bash

# Setup Kubernetes API proxy for Backstage integration
set -e

echo "🔧 Setting up Kubernetes API proxy for Backstage..."

# Check if kubectl is available
if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl not found. Please install kubectl first."
    exit 1
fi

# Check if Minikube is running
if ! minikube status > /dev/null 2>&1; then
    echo "❌ Minikube is not running. Please start Minikube first."
    exit 1
fi

# Start kubectl proxy in background
echo "🚀 Starting kubectl proxy on port 8001..."
kubectl proxy --port=8001 &
PROXY_PID=$!

echo "✅ Kubernetes API proxy started with PID: $PROXY_PID"
echo "🌐 API accessible at: http://localhost:8001"
echo ""
echo "📋 Available endpoints:"
echo "  • Deployments: http://localhost:8001/api/v1/namespaces/{namespace}/deployments"
echo "  • Pods: http://localhost:8001/api/v1/namespaces/{namespace}/pods"
echo "  • Services: http://localhost:8001/api/v1/namespaces/{namespace}/services"
echo ""
echo "⚠️  To stop the proxy, run: kill $PROXY_PID"

# Save PID for later cleanup
echo $PROXY_PID > /tmp/kubectl-proxy.pid

# Keep the script running
wait $PROXY_PID
