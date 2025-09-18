#!/usr/bin/env python3
import http.server
import socketserver
import urllib.request
import urllib.parse
import json
from urllib.error import HTTPError, URLError

class CORSProxyHandler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        # Forward request to kubectl proxy
        kubectl_url = f"http://localhost:8001{self.path}"
        print(f"Proxying request: {kubectl_url}")
        
        try:
            with urllib.request.urlopen(kubectl_url) as response:
                data = response.read()
                
                # Send successful response with CORS headers
                self.send_response(200)
                self.send_cors_headers()
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(data)
                
        except HTTPError as e:
            print(f"HTTP Error: {e.code} - {e.reason}")
            self.send_response(e.code)
            self.send_cors_headers()
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            error_response = json.dumps({
                "error": f"HTTP {e.code}: {e.reason}",
                "url": kubectl_url
            }).encode()
            self.wfile.write(error_response)
            
        except URLError as e:
            print(f"URL Error: {str(e)}")
            self.send_response(500)
            self.send_cors_headers()
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            error_response = json.dumps({
                "error": f"Connection error: {str(e)}",
                "url": kubectl_url
            }).encode()
            self.wfile.write(error_response)
    
    def do_OPTIONS(self):
        # Handle preflight requests
        self.send_response(200)
        self.send_cors_headers()
        self.end_headers()
    
    def send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept')
        self.send_header('Access-Control-Max-Age', '86400')

if __name__ == "__main__":
    PORT = 8002
    
    with socketserver.TCPServer(("", PORT), CORSProxyHandler) as httpd:
        print(f"CORS proxy server running on port {PORT}")
        print(f"Forwarding requests to kubectl proxy on port 8001")
        httpd.serve_forever()
