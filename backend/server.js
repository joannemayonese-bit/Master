const express = require('express');
const app = express();
const path = require('path');

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============ In-Memory Database ============
let students = [
    { id: 1, name: 'Ali Khan', class: '10th', rollNumber: 101, email: 'ali@school.com' },
    { id: 2, name: 'Sara Ahmed', class: '10th', rollNumber: 102, email: 'sara@school.com' },
    { id: 3, name: 'Usman Ali', class: '9th', rollNumber: 201, email: 'usman@school.com' }
];

let teachers = [
    { id: 1, name: 'Sir Ahmed', subject: 'Computer Science', email: 'ahmed@school.com', phone: '0300-1234567' },
    { id: 2, name: 'Ma\'am Fatima', subject: 'Mathematics', email: 'fatima@school.com', phone: '0300-7654321' }
];

let studentIdCounter = 4;
let teacherIdCounter = 3;

// ============ STUDENT API ENDPOINTS ============

// GET all students
app.get('/api/students', (req, res) => {
    res.json(students);
});

// GET single student by ID
app.get('/api/students/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const student = students.find(s => s.id === id);
    if (!student) {
        return res.status(404).json({ error: 'Student not found' });
    }
    res.json(student);
});

// POST create a new student
app.post('/api/students', (req, res) => {
    const { name, class: studentClass, rollNumber, email } = req.body;
    
    if (!name || !studentClass || !rollNumber) {
        return res.status(400).json({ error: 'Name, class, and roll number are required' });
    }

    const newStudent = {
        id: studentIdCounter++,
        name,
        class: studentClass,
        rollNumber: parseInt(rollNumber),
        email: email || ''
    };
    students.push(newStudent);
    res.status(201).json(newStudent);
});

// PUT update a student
app.put('/api/students/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const student = students.find(s => s.id === id);
    
    if (!student) {
        return res.status(404).json({ error: 'Student not found' });
    }

    const { name, class: studentClass, rollNumber, email } = req.body;
    
    if (name) student.name = name;
    if (studentClass) student.class = studentClass;
    if (rollNumber) student.rollNumber = parseInt(rollNumber);
    if (email !== undefined) student.email = email;

    res.json(student);
});

// DELETE a student
app.delete('/api/students/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = students.findIndex(s => s.id === id);
    
    if (index === -1) {
        return res.status(404).json({ error: 'Student not found' });
    }

    const deletedStudent = students.splice(index, 1)[0];
    res.json({ message: 'Student deleted successfully', student: deletedStudent });
});

// ============ TEACHER API ENDPOINTS ============

// GET all teachers
app.get('/api/teachers', (req, res) => {
    res.json(teachers);
});

// GET single teacher by ID
app.get('/api/teachers/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const teacher = teachers.find(t => t.id === id);
    if (!teacher) {
        return res.status(404).json({ error: 'Teacher not found' });
    }
    res.json(teacher);
});

// POST create a new teacher
app.post('/api/teachers', (req, res) => {
    const { name, subject, email, phone } = req.body;
    
    if (!name || !subject) {
        return res.status(400).json({ error: 'Name and subject are required' });
    }

    const newTeacher = {
        id: teacherIdCounter++,
        name,
        subject,
        email: email || '',
        phone: phone || ''
    };
    teachers.push(newTeacher);
    res.status(201).json(newTeacher);
});

// PUT update a teacher
app.put('/api/teachers/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const teacher = teachers.find(t => t.id === id);
    
    if (!teacher) {
        return res.status(404).json({ error: 'Teacher not found' });
    }

    const { name, subject, email, phone } = req.body;
    
    if (name) teacher.name = name;
    if (subject) teacher.subject = subject;
    if (email !== undefined) teacher.email = email;
    if (phone !== undefined) teacher.phone = phone;

    res.json(teacher);
});

// DELETE a teacher
app.delete('/api/teachers/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = teachers.findIndex(t => t.id === id);
    
    if (index === -1) {
        return res.status(404).json({ error: 'Teacher not found' });
    }

    const deletedTeacher = teachers.splice(index, 1)[0];
    res.json({ message: 'Teacher deleted successfully', teacher: deletedTeacher });
});

// ============ Legacy endpoints (for backward compatibility) ============
app.get('/student', (req, res) => {
    const studentData = {
        name: "Ali Khan",
        class: "10th",
        rollNumber: 45
    };
    res.json(studentData);
});

app.get('/teacher', (req, res) => {
    const teacherData = {
        name: "Sir Ahmed",
        subject: "Computer Science"
    };
    res.json(teacherData);
});

app.get('/school', (req, res) => {
    const schoolData = {
        schoolName: "City High School",
        principal: "Mr. Ali",
        students: 500
    };
    res.json(schoolData);
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});