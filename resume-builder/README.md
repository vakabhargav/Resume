# Resume Builder

Full-stack resume builder — React + Node.js + MySQL.

## Setup

### 1. Database
Run `backend/schema.sql` in your MySQL client:
```sql
source schema.sql
```

### 2. Backend
```bash
cd backend
npm install
# Edit .env with your DB credentials
npm run dev
```
Runs on http://localhost:5000

### 3. Frontend
```bash
cd frontend
npm install
npm start
```
Runs on http://localhost:3000

## Features
- Create, edit, delete resumes
- Sections: personal info, work experience, education, skills
- Live preview with print/PDF export
