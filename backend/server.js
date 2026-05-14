const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'data.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
// Serve static frontend files
app.use(express.static(path.join(__dirname, '../public')));

// Helper to read data
const readData = () => {
    try {
        const rawData = fs.readFileSync(DATA_FILE);
        return JSON.parse(rawData);
    } catch (err) {
        console.error("Error reading data.json:", err);
        return { users: [], students: [], courses: [], attendance: [] };
    }
};

// Helper to write data
const writeData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("Error writing data.json:", err);
    }
};

// --- AUTHENTICATION API ---
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const data = readData();
    const user = data.users.find(u => u.username === username && u.password === password);
    
    // Check if the login matches a user record
    if (user) {
        res.json({ success: true, user: { id: user.id, username: user.username, role: user.role, name: user.name } });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

app.post('/api/auth/signup', (req, res) => {
    const { username, password, name, role } = req.body;
    const data = readData();
    
    // Check if user already exists
    if (data.users.some(u => u.username === username)) {
        return res.status(400).json({ success: false, message: 'Username already exists' });
    }

    const newUser = {
        id: (role === 'student' ? 'stu' : 'adm') + Date.now(),
        username,
        password,
        role: role || 'student', // Default to student
        name
    };
    
    data.users.push(newUser);
    
    // If student, also create a dummy student record
    if (role === 'student') {
        data.students.push({
            id: newUser.id,
            name: newUser.name,
            rollNumber: username,
            courseId: 'none',
            email: username + '@example.com',
            contact: 'N/A'
        });
    }

    writeData(data);
    res.json({ success: true, message: 'Signup successful!', user: newUser });
});

// --- DASHBOARD STATS API ---
app.get('/api/stats', (req, res) => {
    const data = readData();
    res.json({
        totalStudents: data.students.length,
        totalCourses: data.courses.length,
        totalUsers: data.users.length
    });
});

// --- STUDENTS API ---
app.get('/api/students', (req, res) => {
    const data = readData();
    res.json(data.students);
});

app.post('/api/students', (req, res) => {
    const data = readData();
    const newStudent = { id: 'stu' + Date.now(), ...req.body };
    data.students.push(newStudent);
    // Also create a user login for the student
    data.users.push({
        id: newStudent.id,
        username: newStudent.rollNumber, // default username is roll number
        password: 'password', // default password
        role: 'student',
        name: newStudent.name
    });
    writeData(data);
    res.json({ success: true, message: 'Student added successfully!', student: newStudent });
});

app.delete('/api/students/:id', (req, res) => {
    const data = readData();
    const studentId = req.params.id;
    data.students = data.students.filter(s => s.id !== studentId);
    data.users = data.users.filter(u => u.id !== studentId); // delete associated user
    writeData(data);
    res.json({ success: true, message: 'Student deleted successfully!' });
});

app.put('/api/students/:id', (req, res) => {
    const data = readData();
    const studentId = req.params.id;
    const index = data.students.findIndex(s => s.id === studentId);
    if (index > -1) {
        data.students[index] = { ...data.students[index], ...req.body };
        // Update user name if needed
        const userIndex = data.users.findIndex(u => u.id === studentId);
        if(userIndex > -1) {
            data.users[userIndex].name = data.students[index].name;
            data.users[userIndex].username = data.students[index].rollNumber;
        }
        writeData(data);
        res.json({ success: true, message: 'Student updated successfully!' });
    } else {
        res.status(404).json({ success: false, message: 'Student not found' });
    }
});

// --- COURSES API ---
app.get('/api/courses', (req, res) => {
    const data = readData();
    res.json(data.courses);
});

app.post('/api/courses', (req, res) => {
    const data = readData();
    const newCourse = { id: 'c' + Date.now(), ...req.body };
    data.courses.push(newCourse);
    writeData(data);
    res.json({ success: true, message: 'Course added', course: newCourse });
});

app.delete('/api/courses/:id', (req, res) => {
    const data = readData();
    data.courses = data.courses.filter(c => c.id !== req.params.id);
    writeData(data);
    res.json({ success: true, message: 'Course deleted' });
});

// --- ATTENDANCE API ---
app.get('/api/attendance', (req, res) => {
    const data = readData();
    // Optional query param filter by student
    if(req.query.studentId) {
        const filtered = data.attendance.filter(a => a.studentId === req.query.studentId);
        return res.json(filtered);
    }
    res.json(data.attendance);
});

app.post('/api/attendance', (req, res) => {
    const data = readData();
    const newAttendance = { id: 'att' + Date.now(), ...req.body };
    data.attendance.push(newAttendance);
    writeData(data);
    res.json({ success: true, message: 'Attendance marked', attendance: newAttendance });
});

// Root fallback to index.html (Handled automatically by static if index.html exists, but good practice for SPA-like behaviour if we add client-side routing)
app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
