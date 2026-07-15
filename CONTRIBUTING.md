# Guía de Contribución — NetMonitor

¡Gracias por tu interés en contribuir a NetMonitor!

## Flujo de trabajo

1. **Fork** del repositorio
2. Crea una rama: `git checkout -b feat/nueva-funcionalidad`
3. Haz tus cambios con commits descriptivos
4. Asegúrate de que los tests pasen: `cd backend && npm test`
5. Abre un **Pull Request** hacia `develop`

## Estándares de código

- JavaScript ES Modules (`import/export`)
- Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`
- Funciones y variables en inglés; comentarios en español están bien
- Componentes React: funcionales con hooks

## Configuración local

```bash
git clone https://github.com/TU_USUARIO/netmonitor.git
cd netmonitor
cd backend && npm install && cp .env.example .env
cd ../frontend && npm install && cp .env.example .env
```

## Reporte de bugs

Usa el template en `.github/ISSUE_TEMPLATE/bug_report.md`.
