# Subdomain Routing Guide

## Overview

You mentioned wanting to use subdomains like:
- `main.com` → Home page
- `cameras.main.com` → Camera page
- `table.main.com` → People page

This requires both **server-side configuration** and **application updates**.

---

## 🌐 Architecture for Subdomain Routing

```
                    ┌─────────────────┐
                    │   DNS Server    │
                    │  (Your Domain)  │
                    └────────┬────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
   main.com         cameras.main.com      table.main.com
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
                            ▼
                  ┌─────────────────────┐
                  │   Web Server        │
                  │  (nginx/Apache)     │
                  └─────────┬───────────┘
                            │
                            ▼
                  ┌─────────────────────┐
                  │   React App         │
                  │  (Same Build)       │
                  └─────────────────────┘
```

---

## Option 1: Client-Side Detection (Recommended for React)

### Step 1: Update Your React App

Create a subdomain router utility:

```typescript
// src/utils/subdomainRouter.ts
export const getSubdomain = (): string | null => {
  const host = window.location.host;
  const parts = host.split('.');
  
  // localhost or IP address
  if (parts.length < 3) {
    return null;
  }
  
  // Get subdomain (first part)
  const subdomain = parts[0];
  
  // Ignore 'www'
  if (subdomain === 'www') {
    return null;
  }
  
  return subdomain;
};

export const getInitialRoute = (): string => {
  const subdomain = getSubdomain();
  
  switch (subdomain) {
    case 'cameras':
      return '/cameras';
    case 'table':
    case 'people':
      return '/people';
    default:
      return '/';
  }
};
```

### Step 2: Update App.tsx

```typescript
import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CameraPage from './pages/CameraPage';
import PeoplePage from './pages/PeoplePage';
import { getInitialRoute } from './utils/subdomainRouter';
import './styles/App.css';

function SubdomainRedirect() {
  const navigate = useNavigate();
  
  useEffect(() => {
    const initialRoute = getInitialRoute();
    if (initialRoute !== '/') {
      navigate(initialRoute, { replace: true });
    }
  }, [navigate]);
  
  return null;
}

function App() {
  return (
    <Router>
      <SubdomainRedirect />
      <div className="App">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cameras" element={<CameraPage />} />
          <Route path="/people" element={<PeoplePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
```

---

## Option 2: Server-Side Routing (nginx)

### nginx Configuration

```nginx
# /etc/nginx/sites-available/rgbsite

# Main domain
server {
    listen 80;
    server_name main.com www.main.com;
    root /var/www/rgbsite/build;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}

# Cameras subdomain
server {
    listen 80;
    server_name cameras.main.com;
    root /var/www/rgbsite/build;
    index index.html;

    location / {
        try_files $uri /index.html;
        # Add header to indicate subdomain
        add_header X-Subdomain cameras;
    }
}

# Table/People subdomain
server {
    listen 80;
    server_name table.main.com people.main.com;
    root /var/www/rgbsite/build;
    index index.html;

    location / {
        try_files $uri /index.html;
        add_header X-Subdomain table;
    }
}
```

---

## Option 3: Separate Builds (Not Recommended)

You could build separate apps for each subdomain, but this creates maintenance overhead.

---

## 🚀 Implementation Steps

### For Development (localhost)

1. **Edit your hosts file:**

**Linux/Mac** (`/etc/hosts`):
```
127.0.0.1 main.local
127.0.0.1 cameras.main.local
127.0.0.1 table.main.local
```

**Windows** (`C:\Windows\System32\drivers\etc\hosts`):
```
127.0.0.1 main.local
127.0.0.1 cameras.main.local
127.0.0.1 table.main.local
```

2. **Update package.json:**
```json
{
  "scripts": {
    "start": "PORT=80 react-scripts start"
  }
}
```

3. **Test with:**
- `http://main.local` → Home
- `http://cameras.main.local` → Cameras
- `http://table.main.local` → People

### For Production

1. **DNS Configuration:**
   - Add A records for each subdomain pointing to your server IP
   - Or CNAME records pointing to main domain

2. **SSL Certificates:**
   - Use Let's Encrypt with wildcard certificate:
   ```bash
   certbot certonly --dns-cloudflare -d main.com -d *.main.com
   ```

3. **Deploy:**
   - Build your React app: `npm run build`
   - Deploy build folder to your server
   - Configure nginx/Apache
   - Restart web server

---

## 📋 DNS Setup Example

### Cloudflare/Domain Registrar DNS Settings

```
Type    Name      Content           TTL
────────────────────────────────────────
A       @         123.45.67.89      Auto
A       cameras   123.45.67.89      Auto
A       table     123.45.67.89      Auto
CNAME   www       main.com          Auto
```

---

## 🔒 HTTPS Setup (nginx with Let's Encrypt)

```nginx
# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name main.com cameras.main.com table.main.com;
    return 301 https://$host$request_uri;
}

# HTTPS - Main
server {
    listen 443 ssl http2;
    server_name main.com www.main.com;
    
    ssl_certificate /etc/letsencrypt/live/main.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/main.com/privkey.pem;
    
    root /var/www/rgbsite/build;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}

# HTTPS - Cameras
server {
    listen 443 ssl http2;
    server_name cameras.main.com;
    
    ssl_certificate /etc/letsencrypt/live/main.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/main.com/privkey.pem;
    
    root /var/www/rgbsite/build;
    index index.html;
    
    location / {
        try_files $uri /index.html;
    }
}

# HTTPS - Table
server {
    listen 443 ssl http2;
    server_name table.main.com;
    
    ssl_certificate /etc/letsencrypt/live/main.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/main.com/privkey.pem;
    
    root /var/www/rgbsite/build;
    index index.html;
    
    location / {
        try_files $uri /index.html;
    }
}
```

---

## 🎯 Cross-Subdomain Navigation

Update your HomePage component to use full URLs for subdomains:

```tsx
// src/pages/HomePage.tsx
import React from 'react';
import '../styles/HomePage.css';

const HomePage: React.FC = () => {
  const getSubdomainUrl = (subdomain: string, path: string) => {
    const host = window.location.host;
    const parts = host.split('.');
    
    // Development
    if (parts.length < 2) {
      return path; // Use relative path
    }
    
    // Production with subdomain
    const domain = parts.slice(-2).join('.');
    const protocol = window.location.protocol;
    return `${protocol}//${subdomain}.${domain}${path}`;
  };

  return (
    <div className="home-page">
      <header className="home-header">
        <h1>RGB Monitoring System</h1>
        <p>Real-time camera monitoring and people management</p>
      </header>

      <div className="home-content">
        <div className="navigation-cards">
          <a 
            href={getSubdomainUrl('cameras', '/cameras')} 
            className="nav-card cameras-card"
          >
            <div className="card-icon">📹</div>
            <h2>Camera View</h2>
            <p>Monitor real-time camera feeds</p>
          </a>

          <a 
            href={getSubdomainUrl('table', '/people')} 
            className="nav-card people-card"
          >
            <div className="card-icon">👥</div>
            <h2>People Management</h2>
            <p>View and manage people information</p>
          </a>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
```

---

## 🧪 Testing

### Local Testing with Subdomains

1. Update hosts file
2. Run app: `npm start`
3. Test URLs:
   - `http://main.local:3000`
   - `http://cameras.main.local:3000`
   - `http://table.main.local:3000`

### Production Testing

1. Deploy to server
2. Configure DNS
3. Set up nginx
4. Test with actual domain

---

## 📊 Comparison of Approaches

| Approach | Pros | Cons | Recommended |
|----------|------|------|-------------|
| **Client-side** | Simple, no server config | SEO considerations | ✅ Yes (for SPA) |
| **Server-side** | Better SEO, faster initial load | More complex setup | ⚠️ If SEO critical |
| **Separate builds** | Complete isolation | High maintenance | ❌ No |

---

## 🎯 Recommendation

For your use case, I recommend **Option 1 (Client-Side Detection)** because:

1. ✅ Simpler to implement
2. ✅ Single React build
3. ✅ Easy to maintain
4. ✅ Works with your existing setup
5. ✅ No server configuration needed initially

You can always add server-side routing later if needed for SEO or performance reasons.

---

## 🚀 Quick Start

**For now (development):**
- Keep using paths: `/`, `/cameras`, `/people`
- Works perfectly without subdomains

**For production (later):**
- Implement Option 1 code above
- Configure DNS
- Set up nginx
- Deploy!

---

## 📝 Note

The current implementation works perfectly with paths (`/cameras`, `/people`). Subdomain routing is optional and can be added later when you're ready to deploy to production with your actual domain.
