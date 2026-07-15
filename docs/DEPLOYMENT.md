# Guía de Despliegue — NetMonitor

## Opción 1: Desarrollo Local

```bash
# Backend (Puerto 3001)
cd backend
cp .env.example .env
npm install
npm run dev

# Frontend (Puerto 5173) — en otra terminal
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Opción 2: Docker Compose

```bash
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener
docker-compose down
```

## Opción 3: Producción en VPS (Linux)

### 1. Preparar servidor (Ubuntu/Debian)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs nginx

# Instalar PM2 globalmente
sudo npm install -g pm2
```

### 2. Clonar y configurar

```bash
git clone https://github.com/TU_USUARIO/netmonitor.git /opt/netmonitor
cd /opt/netmonitor

# Backend
cd backend && npm ci --only=production && cp .env.example .env
# Edita .env con tus valores de producción
nano .env

# Frontend
cd ../frontend && npm ci && npm run build
```

### 3. Iniciar backend con PM2

```bash
cd /opt/netmonitor/backend
pm2 start src/server.js --name netmonitor-api --node-args="--experimental-vm-modules"
pm2 save
pm2 startup
```

### 4. Configurar Nginx

```nginx
# /etc/nginx/sites-available/netmonitor
server {
    listen 80;
    server_name tu-dominio.com;

    # Frontend (archivos estáticos)
    location / {
        root /opt/netmonitor/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # WebSocket
    location /ws {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/netmonitor /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

## Variables de entorno en producción

```env
PORT=3001
NODE_ENV=production
FRONTEND_URL=https://tu-dominio.com
LOG_LEVEL=warn
METRICS_INTERVAL=2000
```
