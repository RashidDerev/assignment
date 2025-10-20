# Tasks — тестовое задание (Frontend + Backend)

Две части:
- **frontend/** — SPA на React (Vite + Tailwind), без UI-библиотек.
- **backend/** — REST API на FastAPI + SQLite, Swagger на `/docs`.

## Запуск

### 1) Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload  # http://localhost:8000
```
(Бонус) миграции:
```bash
alembic upgrade head
```

### 2) Frontend
```bash
cd ../frontend
cp .env.example .env
npm install
npm run dev  # http://localhost:5173
```
