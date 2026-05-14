# Smart Student Management System 🎓

A complete Full Stack Web Application designed for managing students, courses, and attendance. Built with a clean, modern, and responsive UI ideal for a college project submission.

## Features
- **User Authentication**: Secure login system with separate roles (Admin / Student).
- **Admin Dashboard**: Manage students (CRUD), courses, and attendance records. Visual stats overview.
- **Student Dashboard**: Students can log in to view their profile, enrolled courses, and attendance status.
- **Modern UI/UX**: Responsive design with an embedded Dark Mode toggle and smooth dashboard navigation.
- **Simple Persistence**: Uses a lightweight JSON file database (`data.json`) requiring no extra setup, keeping explanations clear and viva preparation simple.

## Technologies Used
- **Frontend**: HTML5, Vanilla CSS3 (with CSS Variables & Flexbox), Vanilla JavaScript (ES6).
- **Backend / API**: Node.js and Express.js.
- **Database**: File-based persistence using Node.js `fs` module (`data.json`).

## Project Folder Structure
```
Student Management Full Stack/
│
├── backend/
│   ├── server.js          # Express server & API Endpoints
│   └── data/
│       └── data.json      # Complete mock database
│
├── public/                # Static frontend assets
│   ├── index.html         # Login Page
│   ├── admin.html         # Admin Dashboard UI
│   ├── student.html       # Student Dashboard UI
│   ├── css/
│   │   └── style.css      # Shared Modern stylesheet
│   └── js/
│       ├── auth.js        # Auth logic
│       ├── admin.js       # Admin API integration
│       └── student.js     # Student API integration
│
├── package.json           # Project dependencies
└── README.md              # You are reading this!
```

## How to Run locally

### Prerequisites
Make sure you have **Node.js** installed on your system.

### Steps
1. Open up your terminal in the root directory (`student Management Full stck`).
2. Install the necessary server packages by running:
   ```bash
   npm install
   ```
3. Start the application:
   ```bash
   node backend/server.js
   ```
4. Open your browser and go to `http://localhost:3000`.

### Default Credentials
To test the functionality, use the pre-loaded data:

**Admin**
- Username: `admin`
- Password: `password`

**Student**
- Username: `student1`
- Password: `password`

## Note for Viva
* The file structure relies on the **Model-View-Controller (MVC)** architectural pattern simplified for Express.
* The frontend uses `fetch()` async/await calls to communicate symmetrically with the REST API.
* Token/Session management is simulated utilizing `localStorage` on the client side for simplicity.
