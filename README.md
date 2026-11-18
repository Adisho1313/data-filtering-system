# Data Filtering and Dissemination System (DFDS)
**Client:** Information Network Security Administration (INSA)  
**Tech Stack:** Django REST Framework, React.js (Vite + Tailwind CSS), MySQL / SQLite, JWT Authentication, Role-Based Access Control (RBAC)

---

## Project Architecture
```text
data-filtering-system/
├── backend/                  # Django REST Framework API Server
│   ├── core/                 # Settings, JWT & MySQL configuration, URLs
│   ├── api/                  # RBAC Models, Permissions, Filters, Serializers, Views
│   ├── manage.py
│   └── requirements.txt
├── frontend/                 # React.js Interactive Dashboard
│   ├── src/
│   │   ├── components/       # CreateRecordModal, DisseminateModal
│   │   ├── pages/            # LoginPage, DashboardPage
│   │   ├── services/         # Axios JWT Interceptor
│   │   └── App.jsx
│   └── package.json
└── README.md
```

---

## Step 1: Run the Django Backend (Terminal 1 in VS Code)
```bash
cd backend
python -m venv venv
# Windows PowerShell:
venv\Scripts\Activate.ps1
# Linux/macOS:
# source venv/bin/activate

pip install -r requirements.txt
python manage.py makemigrations api
python manage.py migrate
python manage.py seed_data
python manage.py runserver 8000
```

> **MySQL Configuration (Optional):** By default, `.env` uses SQLite so you can run immediately with zero setup. To connect MySQL, copy `backend/.env.example` to `backend/.env`, set `USE_MYSQL=True`, and provide your MySQL credentials (`DB_NAME`, `DB_USER`, `DB_PASSWORD`).

---

## Step 2: Run the React Frontend (Terminal 2 in VS Code)
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## Demo RBAC Accounts (Seeded Automatically)
| Role | Username | Password | Clearance Level |
| :--- | :--- | :--- | :--- |
| **System Administrator** | `admin` | `Insa@2026!` | Full CRUD + Delete + Disseminate (`TOP_SECRET` included) |
| **Security Analyst** | `analyst` | `Analyst@2026!` | Create/Filter/Disseminate up to `CONFIDENTIAL` |
| **Dissemination Recipient** | `recipient` | `Recipient@2026!` | Read-only access to `DISSEMINATED` (`PUBLIC` & `INTERNAL`) |
