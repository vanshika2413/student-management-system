document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('ssms_user'));
    if (!user || user.role !== 'student') {
        window.location.href = 'index.html';
        return;
    }
    document.getElementById('userNameDisplay').textContent = user.name || user.username;
    document.getElementById('welcomeName').textContent = user.name || user.username;
    
    setupThemeToggle();
    setupNavigation();
    
    // Global variable to store student profile loaded from DB
    let currentStudent = null;
    loadStudentData(user.id);
});

function setupNavigation() {
    const links = document.querySelectorAll('.nav-links a');
    const panels = document.querySelectorAll('.section-panel');

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            links.forEach(l => l.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));
            
            link.classList.add('active');
            const targetId = link.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });
}

async function fetchAPI(url) {
    const response = await fetch(url);
    return response.json();
}

async function loadStudentData(userId) {
    // We need to fetch all students and find this specific one since our API is simple
    const students = await fetchAPI('/api/students');
    currentStudent = students.find(s => s.id === userId);
    
    if (currentStudent) {
        // Display Profile
        document.getElementById('profileDetails').innerHTML = `
            <p><strong>Roll Number:</strong> ${currentStudent.rollNumber}</p>
            <p><strong>Name:</strong> ${currentStudent.name}</p>
            <p><strong>Enrolled Course ID:</strong> ${currentStudent.courseId}</p>
            <p><strong>Email:</strong> ${currentStudent.email}</p>
            <p><strong>Contact:</strong> ${currentStudent.contact}</p>
        `;

        // Load specific course
        const courses = await fetchAPI('/api/courses');
        const enrolled = courses.find(c => c.id === currentStudent.courseId);
        
        const courseGrid = document.getElementById('studentCoursesGrid');
        if (enrolled) {
            courseGrid.innerHTML = `
                <div class="stat-card">
                    <div class="stat-icon" style="background: rgba(114, 9, 183, 0.1); color: var(--primary-color);">📘</div>
                    <div class="stat-info">
                        <h3>${enrolled.code}</h3>
                        <p style="font-size: 1.1rem; margin-top: 5px;">${enrolled.name}</p>
                    </div>
                </div>
            `;
        } else {
            courseGrid.innerHTML = `<p style="padding: 1rem;">No courses currently enrolled.</p>`;
        }

        // Load specific attendance
        const attendance = await fetchAPI('/api/attendance?studentId=' + currentStudent.id);
        const tbody = document.querySelector('#studentAttendanceTable tbody');
        tbody.innerHTML = '';
        if (attendance.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center;">No attendance records found.</td></tr>';
        } else {
            attendance.forEach(a => {
                const badgeClass = a.status === 'Present' ? 'badge-present' : 'badge-absent';
                tbody.innerHTML += `
                    <tr>
                        <td>${a.date}</td>
                        <td>${a.courseId}</td>
                        <td><span class="badge ${badgeClass}">${a.status}</span></td>
                    </tr>
                `;
            });
        }
    } else {
        document.getElementById('profileDetails').innerHTML = '<p>Profile details not found. Please contact administration.</p>';
    }
}
