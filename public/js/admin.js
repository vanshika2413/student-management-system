// Protect route and initialize
document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('ssms_user'));
    if (!user || user.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }
    document.getElementById('userNameDisplay').textContent = user.name || user.username;
    setupThemeToggle();
    setupNavigation();
    loadDashboardStats();
    loadStudents();
    loadCourses();
    loadAttendance();

    // Enable Search Functionality
    document.getElementById('searchStudent').addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        filterStudents(searchTerm);
    });
});

let allStudentsData = []; // Store students globally for search
let attendanceChartInstance = null;

function setupNavigation() {
    const links = document.querySelectorAll('.nav-links a');
    const panels = document.querySelectorAll('.section-panel');

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            // Remove active classes
            links.forEach(l => l.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));
            
            // Add active class to clicked link and target panel
            link.classList.add('active');
            const targetId = link.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// --- Fetch API Utils ---
async function fetchAPI(url, method = 'GET', body = null) {
    const options = { method, headers: { 'Content-Type': 'application/json' } };
    if (body) options.body = JSON.stringify(body);
    const response = await fetch(url, options);
    return response.json();
}

// --- Load Data ---
async function loadDashboardStats() {
    const stats = await fetchAPI('/api/stats');
    document.getElementById('totalStudentsStat').textContent = stats.totalStudents || 0;
    document.getElementById('totalCoursesStat').textContent = stats.totalCourses || 0;
    document.getElementById('totalUsersStat').textContent = stats.totalUsers || 0;
}

async function loadStudents() {
    allStudentsData = await fetchAPI('/api/students');
    renderStudentsTable(allStudentsData);
}

function renderStudentsTable(students) {
    const tbody = document.querySelector('#studentsTable tbody');
    tbody.innerHTML = '';
    students.forEach(s => {
        tbody.innerHTML += `
            <tr>
                <td>${s.rollNumber}</td>
                <td>${s.name}</td>
                <td>${s.courseId}</td>
                <td>${s.email}</td>
                <td>${s.contact}</td>
                <td>
                    <button class="btn btn-primary" style="padding: 5px 10px; font-size: 0.8rem;" onclick='editStudent(${JSON.stringify(s)})'>Edit</button>
                    <button class="btn btn-danger" style="padding: 5px 10px; font-size: 0.8rem;" onclick="deleteStudent('${s.id}')">Delete</button>
                </td>
            </tr>
        `;
    });
}

function filterStudents(term) {
    const filtered = allStudentsData.filter(s => 
        s.name.toLowerCase().includes(term) || 
        s.rollNumber.toLowerCase().includes(term)
    );
    renderStudentsTable(filtered);
}

async function loadCourses() {
    const courses = await fetchAPI('/api/courses');
    const tbody = document.querySelector('#coursesTable tbody');
    tbody.innerHTML = '';
    courses.forEach(c => {
        tbody.innerHTML += `
            <tr>
                <td>${c.code}</td>
                <td>${c.name}</td>
                <td>
                    <button class="btn btn-danger" style="padding: 5px 10px; font-size: 0.8rem;" onclick="deleteCourse('${c.id}')">Delete</button>
                </td>
            </tr>
        `;
    });
}

async function loadAttendance() {
    const attendance = await fetchAPI('/api/attendance');
    const tbody = document.querySelector('#attendanceTable tbody');
    tbody.innerHTML = '';
    
    let presentCount = 0;
    let absentCount = 0;

    attendance.forEach(a => {
        if(a.status === 'Present') presentCount++;
        else absentCount++;

        const badgeClass = a.status === 'Present' ? 'badge-present' : 'badge-absent';
        tbody.innerHTML += `
            <tr>
                <td>${a.date}</td>
                <td>${a.studentId}</td>
                <td>${a.courseId}</td>
                <td><span class="badge ${badgeClass}">${a.status}</span></td>
            </tr>
        `;
    });

    renderChart(presentCount, absentCount);
}

function renderChart(present, absent) {
    const ctx = document.getElementById('attendanceChart').getContext('2d');
    if(attendanceChartInstance) {
        attendanceChartInstance.destroy();
    }
    attendanceChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Present', 'Absent'],
            datasets: [{
                data: [present, absent],
                backgroundColor: ['#4cc9f0', '#ef233c'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: { position: 'right' }
            }
        }
    });
}

// --- Forms and Modals ---
function closeModals() {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
}

// Student Form
function openStudentModal() {
    document.getElementById('studentForm').reset();
    document.getElementById('studentId').value = '';
    document.getElementById('studentModalTitle').textContent = 'Add Student';
    document.getElementById('studentModal').classList.add('active');
}

function editStudent(student) {
    document.getElementById('studentId').value = student.id;
    document.getElementById('s_roll').value = student.rollNumber;
    document.getElementById('s_name').value = student.name;
    document.getElementById('s_course').value = student.courseId;
    document.getElementById('s_email').value = student.email;
    document.getElementById('s_contact').value = student.contact;
    document.getElementById('studentModalTitle').textContent = 'Edit Student';
    document.getElementById('studentModal').classList.add('active');
}

document.getElementById('studentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('studentId').value;
    const body = {
        rollNumber: document.getElementById('s_roll').value,
        name: document.getElementById('s_name').value,
        courseId: document.getElementById('s_course').value,
        email: document.getElementById('s_email').value,
        contact: document.getElementById('s_contact').value
    };

    if (id) {
        await fetchAPI('/api/students/' + id, 'PUT', body);
    } else {
        await fetchAPI('/api/students', 'POST', body);
    }
    
    closeModals();
    loadStudents();
    loadDashboardStats();
});

async function deleteStudent(id) {
    if(confirm('Are you sure you want to delete this student?')) {
        await fetchAPI('/api/students/' + id, 'DELETE');
        loadStudents();
        loadDashboardStats();
    }
}

// Course Form
function openCourseModal() {
    document.getElementById('courseForm').reset();
    document.getElementById('courseModal').classList.add('active');
}

document.getElementById('courseForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        code: document.getElementById('c_code').value,
        name: document.getElementById('c_name').value
    };
    await fetchAPI('/api/courses', 'POST', body);
    closeModals();
    loadCourses();
    loadDashboardStats();
});

async function deleteCourse(id) {
    if(confirm('Are you sure you want to delete this course?')) {
        await fetchAPI('/api/courses/' + id, 'DELETE');
        loadCourses();
        loadDashboardStats();
    }
}

// Attendance Form
function openAttendanceModal() {
    document.getElementById('attendanceForm').reset();
    document.getElementById('a_date').valueAsDate = new Date(); // set today's date
    document.getElementById('attendanceModal').classList.add('active');
}

document.getElementById('attendanceForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        studentId: document.getElementById('a_student').value,
        courseId: document.getElementById('a_course').value,
        date: document.getElementById('a_date').value,
        status: document.getElementById('a_status').value
    };
    await fetchAPI('/api/attendance', 'POST', body);
    closeModals();
    loadAttendance();
});
