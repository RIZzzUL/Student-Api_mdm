# Student Management System (`student-api`)

A full-stack Student Management System built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)** on the backend, paired with a modern **HTML, CSS, and vanilla JavaScript** dashboard served statically from `/public`.

---

## Project Overview

- **RESTful API** with Mongoose schema validation, ObjectId verification, search/course filtering, and centralized error handling.
- **Consistent JSON Shape**: Every API response returns `{ success, data, message, errors }` (plus `count` on list responses).
- **Zero-Framework Frontend**: Glassmorphism cards, animated gradient hero, light/dark mode toggle, debounced live search (`300ms`), course filtering, card/table switcher, accessible Add/Edit/Delete modals, toast notifications, skeleton loaders, sorting, and CSV export.

---

## Folder Structure

```text
student-api/
├── .env
├── .env.example
├── .gitignore
├── package.json
├── postman_collection.json
├── README.md
├── server.js
├── config/
│   └── db.js
├── models/
│   └── Student.js
├── controllers/
│   └── studentController.js
├── routes/
│   └── studentRoutes.js
├── middleware/
│   └── errorHandler.js
└── public/
    ├── index.html
    ├── style.css
    └── app.js
```

---

## Setup & Running Locally

1. **Ensure MongoDB is running** locally on `mongodb://127.0.0.1:27017` (or set a MongoDB Atlas URI in `.env`).
2. **Navigate to the project folder and install dependencies:**
   ```bash
   cd student-api
   npm install
   ```
3. **Configure environment variables** in `.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/studentdb
   ```
4. **Start the server:**
   - Production: `npm start`
   - Development (auto-restart): `npm run dev`
5. **Open the dashboard:**
   Visit [http://localhost:5000](http://localhost:5000).

---

## API Endpoints

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check | `200` |
| `POST` | `/api/students` | Create a new student | `201`, `400`, `409` |
| `GET` | `/api/students` | List students (`?search=&course=`) | `200` |
| `GET` | `/api/students/:id` | Get a single student by ID | `200`, `400`, `404` |
| `PUT` | `/api/students/:id` | Update a student (runs validators) | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/students/:id` | Delete a student by ID | `200`, `400`, `404` |

### Sample Request (`POST /api/students`)
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@college.edu",
  "rollNo": "CS2026-01",
  "course": "B.Tech Computer Science",
  "age": 20
}
```

### Sample Success Response (`201 Created`)
```json
{
  "success": true,
  "data": {
    "_id": "6751b2c89f12a40012345678",
    "name": "Aarav Sharma",
    "email": "aarav@college.edu",
    "rollNo": "CS2026-01",
    "course": "B.Tech Computer Science",
    "age": 20,
    "createdAt": "2026-12-05T13:00:00.000Z",
    "updatedAt": "2026-12-05T13:00:00.000Z"
  },
  "message": "Student created successfully.",
  "errors": null
}
```

### Sample Validation Error Response (`400 Bad Request`)
```json
{
  "success": false,
  "data": null,
  "message": "Validation failed. Please check the submitted fields.",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address." },
    { "field": "age", "message": "Age must be at least 16." }
  ]
}
```

---

## Deploying with MongoDB Atlas + Render

1. **Create a MongoDB Atlas Cluster:**
   - Sign up at [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free M0 cluster.
   - Create a database user with read/write permissions.
   - Under **Network Access**, add `0.0.0.0/0` so Render's dynamic IPs can connect.
   - Copy the connection string (replace `<password>` and append `/studentdb`).
2. **Deploy to Render:**
   - Push `student-api` to a GitHub repository.
   - In [Render](https://render.com), select **New +** &rarr; **Web Service** and connect your repository.
   - Set **Build Command**: `npm install`
   - Set **Start Command**: `npm start`
   - Add Environment Variable:
     - `MONGO_URI` = `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/studentdb?retryWrites=true&w=majority`
   - Deploy and test `https://<your-app>.onrender.com/api/health`.
