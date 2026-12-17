const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

// Database connection setup
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'mohib12345', // <-- put your actual MySQL root password here
  database: 'advancedcrud_lab'
});

db.connect((err) => {
  if (err) {
    console.error('MySQL connection error:', err);
    return;
  }
  console.log('MySQL Connected!');
});

// Read all students (or filter by email query param)
app.get('/students', (req, res) => {
  const { email } = req.query;
  if (email) {
    db.query(
      'SELECT * FROM student WHERE email LIKE ?',
      [`%${email}%`],
      (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result);
      }
    );
  } else {
    db.query('SELECT * FROM student', (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(result);
    });
  }
});

// Create a new student
app.post('/students', (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }
  db.query(
    'INSERT INTO student (name, email) VALUES (?, ?)',
    [name, email],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ message: 'Student added successfully!', id: result.insertId });
    }
  );
});

// Update existing student
app.put('/students/:id', (req, res) => {
  const { name, email } = req.body;
  const { id } = req.params;
  db.query(
    'UPDATE student SET name = ?, email = ? WHERE id = ?',
    [name, email, id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Student not found.' });
      }
      res.json({ message: 'Student updated successfully!' });
    }
  );
});

// Delete a student by ID
app.delete('/students/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM student WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Student not found.' });
    }
    res.json({ message: 'Student deleted successfully!' });
  });
});

app.listen(3001, () => console.log('Server running on port 3001'));