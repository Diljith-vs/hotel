// server.js

// Import required modules
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

// Create an Express application
const app = express();
const port = 3000;

// Middleware
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Parse JSON request bodies

// --- Database Connection ---
// Create a connection pool to the MySQL database.
// Replace the connection details with your actual MySQL database credentials.
const db = mysql.createPool({
    host: 'localhost',      // Your database host (e.g., 'localhost' or an IP address)
    user: 'root',           // Your database username
    password: '1234',   // Your database password
    database: 'hotel_db',   // The name of your database
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise(); // Use promises for async/await syntax

// --- API Routes ---

/**
 * @route   GET /bookings
 * @desc    Get all hotel bookings
 * @access  Public
 */
app.get('/bookings', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM bookings ORDER BY created_at DESC');
        res.status(200).json(rows);
    } catch (error) {
        console.error('SERVER ERROR: Could not fetch bookings.', error);
        res.status(500).json({ message: 'Error fetching bookings from the database.' });
    }
});

/**
 * @route   POST /book
 * @desc    Create a new booking
 * @access  Public
 */
app.post('/book', async (req, res) => {
    const { name, email, room_type, checkin_date, checkout_date } = req.body;

    // Basic validation
    if (!name || !email || !room_type || !checkin_date || !checkout_date) {
        return res.status(400).json({ message: 'Please fill in all required fields.' });
    }

    try {
        const query = `
            INSERT INTO bookings (name, email, room_type, checkin_date, checkout_date) 
            VALUES (?, ?, ?, ?, ?)
        `;
        await db.query(query, [name, email, room_type, checkin_date, checkout_date]);
        res.status(201).json({ message: 'Booking created successfully!' });
    } catch (error) {
        console.error('SERVER ERROR: Could not create booking.', error);
        res.status(500).json({ message: 'Error creating the booking in the database.' });
    }
});

/**
 * @route   DELETE /cancel/:id
 * @desc    Cancel (delete) a booking by its ID
 * @access  Public
 */
app.delete('/cancel/:id', async (req, res) => {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ message: 'Booking ID is required.' });
    }

    try {
        const query = 'DELETE FROM bookings WHERE id = ?';
        const [result] = await db.query(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Booking not found.' });
        }

        res.status(200).json({ message: 'Booking cancelled successfully.' });
    } catch (error) {
        console.error('SERVER ERROR: Could not cancel booking.', error);
        res.status(500).json({ message: 'Error cancelling the booking in the database.' });
    }
});


// --- Start the Server ---
app.listen(port, () => {
    console.log(`🏨 Hotel management server is running on http://localhost:${port}`);
});
