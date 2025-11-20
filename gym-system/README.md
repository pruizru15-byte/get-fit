# GET FIT — Gym Management System

Proyecto backend + frontend para gestionar clientes, membresías, asistencias y pagos.

Contenido
- `backend/` — Flask API, modelos SQLAlchemy, endpoints y scripts auxiliares.
- `frontend/` — HTML/JS/CSS estático consumiendo la API.

Objetivo de este README
- Dar pasos claros para poner el proyecto en un repositorio público y desplegarlo.

Prerequisitos (desarrollo)
- Python 3.10+ (recomendado)
- Node/npm only if you want to run a static server for the frontend (not required)
- Git

Cómo ejecutar localmente (rápido)
1. Abrir un terminal en `backend/`
2. Crear entorno virtual e instalar dependencias:
```
python -m venv .venv
.venv\\Scripts\\activate   # Windows
pip install -r requirements.txt
```
3. Configurar variables de entorno (opcional): crear `.env` con `FLASK_APP=app.py` y configuraciones de DB/JWT según `config.py`.
4. Ejecutar la aplicación:
```
python app.py
```
5. Abrir `frontend/reportes.html` o servir `frontend/` con un servidor estático si prefieres.

Publicar el proyecto en GitHub (resumen rápido)
1. Inicializa git si no está inicializado:
```
git init
git add .
git commit -m "Initial commit"
```
2. Crea un repo nuevo en GitHub (web UI) y copia la URL remota (por ejemplo `git@github.com:tu-usuario/get-fit.git`).
3. Añade el remoto y haz push:
```
git remote add origin <REMOTE_URL>
git branch -M main
git push -u origin main
```
Alternativa: usar la CLI `gh repo create` si tienes instalada la GitHub CLI.

Despliegue recomendado (sencillo)
- Usar Render.com o Railway.app: ambos soportan despliegue automático desde GitHub.
- Añade variables de entorno (`DATABASE_URL`, `JWT_SECRET_KEY`, etc.) en la configuración del servicio.
- Para Render: crea un servicio tipo web, build command `pip install -r requirements.txt`, start command `python app.py`.

Opcionales que puedo añadir ahora
- `Dockerfile` y `docker-compose.yml` para desplegar con contenedores.
- Workflow de GitHub Actions para CI (lint/tests) y despliegue automático.
- Licencia (MIT) y plantilla `CONTRIBUTING.md`.

Si quieres, puedo:
- Crear el repo público en tu cuenta usando la GitHub CLI (necesitarás autorizar o ejecutar el comando localmente).
- Crear `Dockerfile` y `docker-compose.yml` y un workflow de GitHub Actions.
- Añadir una licencia (MIT) y un archivo `CODE_OF_CONDUCT.md`.

Dime qué prefieres y lo implemento: crear archivos adicionales (Docker, Actions), o prepararte los comandos exactos para ejecutar localmente y en GitHub.
