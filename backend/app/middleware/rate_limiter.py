from fastapi import Request, HTTPException
import time
from typing import Dict, List

# Simple in-memory rate limiter
ip_requests: Dict[str, List[float]] = {}

def rate_limit(requests_per_minute: int):
    def dependency(request: Request):
        client_ip = request.client.host if request.client else "unknown"
        now = time.time()
        
        if client_ip not in ip_requests:
            ip_requests[client_ip] = []
            
        # Clean up old timestamps (older than 60 seconds)
        ip_requests[client_ip] = [ts for ts in ip_requests[client_ip] if now - ts < 60]
        
        if len(ip_requests[client_ip]) >= requests_per_minute:
            raise HTTPException(status_code=429, detail="Too Many Requests")
            
        ip_requests[client_ip].append(now)
        return True
    return dependency
