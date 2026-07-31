// ============ State Management ============
let currentEditType = null; // 'student' or 'teacher'
let currentEditId = null;

// ============ Tab Switching ============
function switchTab(tab) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    if (tab === 'students') {
        document.querySelectorAll('.tab-btn')[0].classList.add('active');
        document.getElementById('students-tab').classList.add('active');
        loadStudents();
    } else {
        document.querySelectorAll('.tab-btn')[1].classList.add('active');
        document.getElementById('teachers-tab').classList.add('active');
        loadTeachers();
    }
}

// ============ Toast Notifications ============
function showToast(message, type = 'success') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.5s ease';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// ============ Modal Operations ============
function openModal() {
    document.getElementById('editModal').classList.add('active');
}

function closeModal() {
    document.getElementById('editModal').classList.remove('active');
    currentEditType = null;
    currentEditId = null;
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        closeModal();
    }
});

// ============ STUDENT CRUD OPERATIONS ============

// Load all students
async function loadStudents() {
    try {
        const response = await fetch('/api/students');
        const students = await response.json();
        renderStudents(students);
        document.getElementById('student-count').textContent = students.length;
    } catch (error) {
        console.error('Error loading students:', error);
        showToast('Failed to load students', 'error');
    }
}

// Render students table
function renderStudents(students) {
    const tbody = document.getElementById('students-table-body');
    
    if (students.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <i>📋</i>
                    No students found. Add your first student above!
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = students.map(student => `
        <tr>
            <td>${student.id}</td>
            <td><strong>${escapeHtml(student.name)}</strong></td>
            <td>${escapeHtml(student.class)}</td>
            <td>${student.rollNumber}</td>
            <td>${escapeHtml(student.email || '-')}</td>
            <td>
                <div class="action-btns">
                    <button class="btn btn-edit" onclick="editStudent(${student.id})">✏️ Edit</button>
                    <button class="btn btn-delete" onclick="deleteStudent(${student.id})">🗑️ Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Add a new student
async function addStudent() {
    const name = document.getElementById('student-name').value.trim();
    const studentClass = document.getElementById('student-class').value.trim();
    const rollNumber = document.getElementById('student-roll').value.trim();
    const email = document.getElementById('student-email').value.trim();

    if (!name || !studentClass || !rollNumber) {
        showToast('Please fill in name, class, and roll number', 'error');
        return;
    }

    try {
        const response = await fetch('/api/students', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, class: studentClass, rollNumber: parseInt(rollNumber), email })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error);
        }

        // Clear form
        document.getElementById('student-name').value = '';
        document.getElementById('student-class').value = '';
        document.getElementById('student-roll').value = '';
        document.getElementById('student-email').value = '';

        showToast('Student added successfully!', 'success');
        loadStudents();
    } catch (error) {
        console.error('Error adding student:', error);
        showToast(error.message || 'Failed to add student', 'error');
    }
}

// Edit student - open modal
async function editStudent(id) {
    try {
        const response = await fetch(`/api/students/${id}`);
        if (!response.ok) throw new Error('Student not found');
        const student = await response.json();

        currentEditType = 'student';
        currentEditId = id;

        document.getElementById('modal-title').textContent = '✏️ Edit Student';
        document.getElementById('modal-body').innerHTML = `
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" id="edit-name" value="${escapeHtml(student.name)}" required>
            </div>
            <div class="form-group">
                <label>Class</label>
                <input type="text" id="edit-class" value="${escapeHtml(student.class)}" required>
            </div>
            <div class="form-group">
                <label>Roll Number</label>
                <input type="number" id="edit-roll" value="${student.rollNumber}" required>
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="edit-email" value="${escapeHtml(student.email || '')}">
            </div>
        `;

        openModal();
    } catch (error) {
        console.error('Error loading student:', error);
        showToast('Failed to load student data', 'error');
    }
}

// Edit teacher - open modal
async function editTeacher(id) {
    try {
        const response = await fetch(`/api/teachers/${id}`);
        if (!response.ok) throw new Error('Teacher not found');
        const teacher = await response.json();

        currentEditType = 'teacher';
        currentEditId = id;

        document.getElementById('modal-title').textContent = '✏️ Edit Teacher';
        document.getElementById('modal-body').innerHTML = `
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" id="edit-name" value="${escapeHtml(teacher.name)}" required>
            </div>
            <div class="form-group">
                <label>Subject</label>
                <input type="text" id="edit-subject" value="${escapeHtml(teacher.subject)}" required>
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="edit-email" value="${escapeHtml(teacher.email || '')}">
            </div>
            <div class="form-group">
                <label>Phone</label>
                <input type="text" id="edit-phone" value="${escapeHtml(teacher.phone || '')}">
            </div>
        `;

        openModal();
    } catch (error) {
        console.error('Error loading teacher:', error);
        showToast('Failed to load teacher data', 'error');
    }
}

// Save edit from modal
async function saveEdit() {
    if (!currentEditType || !currentEditId) {
        showToast('No record selected for editing', 'error');
        return;
    }

    if (currentEditType === 'student') {
        await saveStudentEdit();
    } else if (currentEditType === 'teacher') {
        await saveTeacherEdit();
    }
}

async function saveStudentEdit() {
    const id = currentEditId;
    const name = document.getElementById('edit-name').value.trim();
    const studentClass = document.getElementById('edit-class').value.trim();
    const rollNumber = document.getElementById('edit-roll').value.trim();
    const email = document.getElementById('edit-email').value.trim();

    if (!name || !studentClass || !rollNumber) {
        showToast('Please fill in name, class, and roll number', 'error');
        return;
    }

    try {
        const response = await fetch(`/api/students/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, class: studentClass, rollNumber: parseInt(rollNumber), email })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error);
        }

        showToast('Student updated successfully!', 'success');
        closeModal();
        loadStudents();
    } catch (error) {
        console.error('Error updating student:', error);
        showToast(error.message || 'Failed to update student', 'error');
    }
}

async function saveTeacherEdit() {
    const id = currentEditId;
    const name = document.getElementById('edit-name').value.trim();
    const subject = document.getElementById('edit-subject').value.trim();
    const email = document.getElementById('edit-email').value.trim();
    const phone = document.getElementById('edit-phone').value.trim();

    if (!name || !subject) {
        showToast('Please fill in name and subject', 'error');
        return;
    }

    try {
        const response = await fetch(`/api/teachers/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, subject, email, phone })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error);
        }

        showToast('Teacher updated successfully!', 'success');
        closeModal();
        loadTeachers();
    } catch (error) {
        console.error('Error updating teacher:', error);
        showToast(error.message || 'Failed to update teacher', 'error');
    }
}

// Delete student
async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;

    try {
        const response = await fetch(`/api/students/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error);
        }

        showToast('Student deleted successfully!', 'success');
        loadStudents();
    } catch (error) {
        console.error('Error deleting student:', error);
        showToast(error.message || 'Failed to delete student', 'error');
    }
}

// ============ TEACHER CRUD OPERATIONS ============

// Load all teachers
async function loadTeachers() {
    try {
        const response = await fetch('/api/teachers');
        const teachers = await response.json();
        renderTeachers(teachers);
        document.getElementById('teacher-count').textContent = teachers.length;
    } catch (error) {
        console.error('Error loading teachers:', error);
        showToast('Failed to load teachers', 'error');
    }
}

// Render teachers table
function renderTeachers(teachers) {
    const tbody = document.getElementById('teachers-table-body');
    
    if (teachers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <i>📋</i>
                    No teachers found. Add your first teacher above!
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = teachers.map(teacher => `
        <tr>
            <td>${teacher.id}</td>
            <td><strong>${escapeHtml(teacher.name)}</strong></td>
            <td>${escapeHtml(teacher.subject)}</td>
            <td>${escapeHtml(teacher.email || '-')}</td>
            <td>${escapeHtml(teacher.phone || '-')}</td>
            <td>
                <div class="action-btns">
                    <button class="btn btn-edit" onclick="editTeacher(${teacher.id})">✏️ Edit</button>
                    <button class="btn btn-delete" onclick="deleteTeacher(${teacher.id})">🗑️ Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Add a new teacher
async function addTeacher() {
    const name = document.getElementById('teacher-name').value.trim();
    const subject = document.getElementById('teacher-subject').value.trim();
    const email = document.getElementById('teacher-email').value.trim();
    const phone = document.getElementById('teacher-phone').value.trim();

    if (!name || !subject) {
        showToast('Please fill in name and subject', 'error');
        return;
    }

    try {
        const response = await fetch('/api/teachers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, subject, email, phone })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error);
        }

        // Clear form
        document.getElementById('teacher-name').value = '';
        document.getElementById('teacher-subject').value = '';
        document.getElementById('teacher-email').value = '';
        document.getElementById('teacher-phone').value = '';

        showToast('Teacher added successfully!', 'success');
        loadTeachers();
    } catch (error) {
        console.error('Error adding teacher:', error);
        showToast(error.message || 'Failed to add teacher', 'error');
    }
}

// Delete teacher
async function deleteTeacher(id) {
    if (!confirm('Are you sure you want to delete this teacher?')) return;

    try {
        const response = await fetch(`/api/teachers/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error);
        }

        showToast('Teacher deleted successfully!', 'success');
        loadTeachers();
    } catch (error) {
        console.error('Error deleting teacher:', error);
        showToast(error.message || 'Failed to delete teacher', 'error');
    }
}

// ============ Utility Functions ============
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============ Initialize on page load ============
document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
});