# Deployment Guide

## 🚀 Deployment Options

This guide covers multiple deployment strategies for your RGB Monitoring System.

---

## 📋 Pre-Deployment Checklist

- [ ] All features tested locally
- [ ] Backend API is ready and accessible
- [ ] Environment variables configured
- [ ] Build runs without errors (`npm run build`)
- [ ] Database is set up (if using real backend)
- [ ] API CORS configured correctly
- [ ] Domain/subdomain DNS configured (if needed)

---

## Option 1: Netlify (Easiest)

### Steps

1. **Push to Git:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy on Netlify:**
   - Go to https://netlify.com
   - Click "Add new site" → "Import an existing project"
   - Connect your Git repository
   - Configure build settings:
     - **Build command:** `npm run build`
     - **Publish directory:** `build`
   - Add environment variables:
     - `REACT_APP_API_BASE_URL`: Your API URL

3. **Configure Redirects:**
   Create `public/_redirects`:
   ```
   /*    /index.html   200
   ```

4. **Custom Domain (Optional):**
   - Go to Domain settings
   - Add your custom domain
   - Configure DNS as instructed

### Subdomain Setup on Netlify

If using subdomains:
1. Deploy once
2. Go to Domain settings
3. Add domain aliases:
   - `cameras.main.com`
   - `table.main.com`

---

## Option 2: Vercel

### Steps

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Deploy:**
   ```bash
   cd /home/gabcro/Code/RGB/reprgb-site
   vercel
   ```

3. **Configure:**
   - Follow prompts
   - Add environment variables in dashboard
   - Set up custom domain if needed

### Vercel Configuration

Create `vercel.json`:
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "env": {
    "REACT_APP_API_BASE_URL": "@api-base-url"
  }
}
```

---

## Option 3: Traditional Server (VPS/Dedicated)

### Requirements
- Ubuntu/Debian server
- nginx or Apache
- Node.js (for building)
- Domain pointing to server

### Step-by-Step Setup

#### 1. Build the Application

```bash
# On your local machine or CI/CD
npm run build
```

#### 2. Upload to Server

```bash
# Using SCP
scp -r build/ user@your-server:/var/www/rgbsite/

# Or using rsync
rsync -avz build/ user@your-server:/var/www/rgbsite/
```

#### 3. Install and Configure nginx

```bash
# On server
sudo apt update
sudo apt install nginx

# Create site configuration
sudo nano /etc/nginx/sites-available/rgbsite
```

**Basic Configuration:**
```nginx
server {
    listen 80;
    server_name main.com www.main.com;
    
    root /var/www/rgbsite/build;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API proxy (if backend on same server)
    location /api/ {
        proxy_pass http://localhost:3001/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 4. Enable Site

```bash
sudo ln -s /etc/nginx/sites-available/rgbsite /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 5. Set Up SSL with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d main.com -d www.main.com
```

For wildcard certificate (subdomains):
```bash
sudo certbot certonly --manual --preferred-challenges=dns -d main.com -d *.main.com
```

---

## Option 4: Docker Deployment

### Dockerfile

Create `Dockerfile`:
```dockerfile
# Build stage
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf for Docker

Create `nginx.conf`:
```nginx
server {
    listen 80;
    server_name _;
    
    root /usr/share/nginx/html;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Build and Run

```bash
# Build image
docker build -t rgbsite .

# Run container
docker run -d -p 80:80 --name rgbsite rgbsite

# With environment variables
docker run -d -p 80:80 \
  -e REACT_APP_API_BASE_URL=http://api.example.com \
  --name rgbsite rgbsite
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  frontend:
    build: .
    ports:
      - "80:80"
    environment:
      - REACT_APP_API_BASE_URL=http://backend:3001/api
    depends_on:
      - backend
  
  backend:
    image: your-backend-image
    ports:
      - "3001:3001"
    environment:
      - DATABASE_URL=postgresql://...
```

---

## Option 5: AWS S3 + CloudFront

### Steps

1. **Create S3 Bucket:**
   ```bash
   aws s3 mb s3://rgbsite
   ```

2. **Configure Bucket for Website:**
   ```bash
   aws s3 website s3://rgbsite \
     --index-document index.html \
     --error-document index.html
   ```

3. **Upload Build:**
   ```bash
   npm run build
   aws s3 sync build/ s3://rgbsite
   ```

4. **Set Bucket Policy:**
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::rgbsite/*"
       }
     ]
   }
   ```

5. **Create CloudFront Distribution:**
   - Origin: S3 bucket
   - Default root object: index.html
   - Error pages: All → /index.html → 200

---

## 🔄 CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test -- --watchAll=false
    
    - name: Build
      run: npm run build
      env:
        REACT_APP_API_BASE_URL: ${{ secrets.API_BASE_URL }}
    
    - name: Deploy to Server
      uses: appleboy/scp-action@master
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.SSH_KEY }}
        source: "build/*"
        target: "/var/www/rgbsite/"
```

---

## 🌍 Environment-Specific Builds

### .env Files

```
.env                # Default (development)
.env.local          # Local overrides (git ignored)
.env.production     # Production settings
.env.staging        # Staging settings
```

### Build Commands

```bash
# Development
npm start

# Production build
npm run build

# Staging build
REACT_APP_ENV=staging npm run build
```

---

## 🔐 Security Best Practices

### 1. Environment Variables

Never commit sensitive data:
```bash
# .env (DON'T COMMIT)
REACT_APP_API_BASE_URL=https://api.example.com
REACT_APP_API_KEY=secret123

# Use .env.example instead (COMMIT)
REACT_APP_API_BASE_URL=http://localhost:3001/api
REACT_APP_API_KEY=your_api_key_here
```

### 2. HTTPS Only

Always use HTTPS in production:
```javascript
// Add to public/index.html
if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
  location.replace(`https:${location.href.substring(location.protocol.length)}`);
}
```

### 3. Security Headers

Add to nginx:
```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
```

### 4. Rate Limiting

```nginx
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

location /api/ {
    limit_req zone=api burst=20;
    proxy_pass http://backend;
}
```

---

## 📊 Performance Optimization

### 1. Build Optimization

```json
// package.json
{
  "scripts": {
    "build": "GENERATE_SOURCEMAP=false react-scripts build"
  }
}
```

### 2. Compression

nginx configuration:
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
gzip_comp_level 6;
```

### 3. Caching

```nginx
location /static/ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

---

## 🧪 Deployment Testing

### Pre-deployment Checks

```bash
# Build locally
npm run build

# Test build locally
npx serve -s build

# Check bundle size
npm run build -- --stats
npx webpack-bundle-analyzer build/bundle-stats.json
```

### Post-deployment Checks

- [ ] Homepage loads correctly
- [ ] All routes work (test each page)
- [ ] API calls work
- [ ] Forms submit correctly
- [ ] Images/assets load
- [ ] Mobile responsiveness
- [ ] Console has no errors
- [ ] Network requests succeed
- [ ] SSL certificate valid
- [ ] SEO meta tags present

---

## 🐛 Troubleshooting

### Blank Page After Deployment

**Cause:** Incorrect base path or routing issues

**Solution:**
1. Check `package.json` for correct `homepage` field
2. Verify nginx/Apache configuration
3. Check browser console for errors

### API Calls Failing

**Cause:** CORS or incorrect API URL

**Solution:**
1. Verify `.env` has correct `REACT_APP_API_BASE_URL`
2. Check backend CORS configuration
3. Test API directly with curl

### Routes Not Working

**Cause:** Server not configured for SPA

**Solution:**
Add rewrite rules (see nginx config above)

---

## 📈 Monitoring

### Add to Production

1. **Analytics:** Google Analytics, Plausible
2. **Error Tracking:** Sentry
3. **Performance:** Lighthouse, Web Vitals
4. **Uptime Monitoring:** UptimeRobot, Pingdom

---

## 🔄 Update Strategy

### Zero-Downtime Deployment

1. Build new version
2. Upload to staging directory
3. Test staging
4. Swap directories:
   ```bash
   mv /var/www/rgbsite/current /var/www/rgbsite/old
   mv /var/www/rgbsite/new /var/www/rgbsite/current
   ```
5. Reload nginx
6. Remove old after verification

---

## ✅ Post-Deployment

- [ ] Test all functionality
- [ ] Monitor error logs
- [ ] Check performance metrics
- [ ] Verify SSL certificate
- [ ] Test from different locations
- [ ] Document deployment date and version
- [ ] Create backup of working version

---

**Congratulations!** Your RGB Monitoring System is now deployed and ready for production use! 🎉
