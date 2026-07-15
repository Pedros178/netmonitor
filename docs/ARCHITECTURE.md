# Arquitectura — NetMonitor

## Diagrama de componentes

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CLIENTE (Browser)                          │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │  React SPA   │  │  Recharts    │  │  WebSocket Client        │  │
│  │  React Router│  │  (gráficas)  │  │  (actualizaciones live)  │  │
│  └──────┬───────┘  └──────────────┘  └───────────┬──────────────┘  │
└─────────┼──────────────────────────────────────────┼───────────────┘
          │ HTTP/REST                                 │ WS
          ▼                                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      SERVIDOR (Node.js/Express)                     │
│                                                                     │
│  ┌──────────────────┐    ┌─────────────────────────────────────┐   │
│  │   REST API       │    │   WebSocket Server                  │   │
│  │  /api/metrics/*  │    │   ws://host:3001/ws                 │   │
│  │  /api/devices/*  │    │   WebSocketManager                  │   │
│  │  /api/alerts/*   │    │   (gestión de clientes)             │   │
│  │  /api/stats/*    │    └────────────────┬────────────────────┘   │
│  └────────┬─────────┘                     │                        │
│           │                               │                        │
│  ┌────────▼──────────────────────────────▼────────────────────┐   │
│  │                    MetricsCollector                         │   │
│  │  • Recolecta datos cada 1000ms con systeminformation       │   │
│  │  • Calcula deltas (red y disco)                            │   │
│  │  • Mantiene historial de 300 puntos (5 min)                │   │
│  │  • Emite payload vía WebSocketManager.broadcast()          │   │
│  └────────────────────────┬────────────────────────────────────┘   │
│                            │                                        │
│  ┌─────────────────────────▼──────────────────────────────────┐   │
│  │                   AlertsService                             │   │
│  │  • Evalúa umbrales: CPU >75/90%, RAM >80/90%, Disk >85/95% │   │
│  │  • Cooldown de 60s por métrica                             │   │
│  │  • Historial de 200 alertas                                │   │
│  └────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     systeminformation (npm)                         │
│                                                                     │
│   currentLoad() │ mem() │ fsSize() │ disksIO() │ networkStats()    │
│   processes()   │ osInfo() │ cpuTemperature() │ networkInterfaces() │
└─────────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    Sistema Operativo (Host)                         │
│              Linux / macOS / Windows                                │
└─────────────────────────────────────────────────────────────────────┘
```

## Flujo de datos WebSocket

```
MetricsCollector.collectAll()   ← cada 1000ms
        │
        ▼
  payload = { cpu, ram, disk, network, processes, os }
        │
        ▼
WebSocketManager.broadcast({ type:'metrics', data: payload })
        │
        ▼ (a todos los clientes conectados)
  Cliente React → MetricsContext.dispatch({ type:'UPDATE_METRICS' })
        │
        ▼
  Estado global actualizado → Re-render de componentes suscritos
```

## Tecnologías

| Capa | Tecnología | Propósito |
|------|-----------|-----------|
| Backend runtime | Node.js 20 | Servidor JS |
| HTTP framework | Express 4 | REST API |
| WebSocket | ws | Streaming en tiempo real |
| Datos del sistema | systeminformation | CPU, RAM, Disco, Red |
| Frontend | React 18 | UI reactiva |
| Routing | React Router 6 | SPA |
| Gráficas | Recharts | Visualización de datos |
| Build | Vite 5 | Bundler moderno |
| CI/CD | GitHub Actions | Tests automáticos |
| Contenedores | Docker + nginx | Despliegue |
