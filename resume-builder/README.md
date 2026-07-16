# 🚀 Resume Builder

A modern **Full-Stack Resume Builder** application that allows users to create, edit, preview, and export professional resumes with ease.

---

## ✨ Features

* 📝 Create and manage multiple resumes
* 👤 Personal Information section
* 💼 Work Experience management
* 🎓 Education details
* 🛠️ Skills section
* 👀 Live Resume Preview
* 📄 Print & PDF Export
* ✏️ Edit and Delete resumes
* ⚡ Fast and responsive user interface

---

## 🛠️ Tech Stack

### Frontend

* React.js
* HTML5
* CSS3
* JavaScript

### Backend

* Node.js
* Express.js

### Database

* MySQL

---

## 📂 Project Structure

```text
Resume-Builder/
│
├── frontend/          # React Frontend
├── backend/           # Node.js & Express Backend
│   ├── schema.sql
│   └── .env
│
└── README.md
```

---

## ⚙️ Installation

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/Resume-Builder.git
cd Resume-Builder
```

---

### 2️⃣ Configure the Database

Open MySQL and execute:

```sql
source backend/schema.sql;
```

Create a `.env` file inside the **backend** folder.

Example:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=resume_builder
PORT=5000
```

---

### 3️⃣ Start the Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

---

### 4️⃣ Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm start
```

Frontend runs at:

```text
http://localhost:3000
```

---

## 📸 Application Workflow

1. Add Personal Information
2. Add Education Details
3. Add Work Experience
4. Add Skills
5. Preview Resume Instantly
6. Print or Download as PDF

---

## 🚀 Future Improvements

* User Authentication
* Multiple Resume Templates
* Dark Mode
* AI Resume Suggestions
* Cloud Storage
* Drag & Drop Resume Sections

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a new branch
3. Commit your changes
4. Push your branch
5. Open a Pull Request

---

## 📜 License

This project is licensed under the **MIT License**.

---

## 👨‍💻 Author

**Bhargav Vaka**

If you found this project helpful, consider giving it a ⭐ on GitHub!
