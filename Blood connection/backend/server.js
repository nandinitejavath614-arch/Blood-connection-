const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('../frontend')); // Serve frontend files

// Fake Database
const DATA_FILE = './data/db.json';

// Initialize database
if (!fs.existsSync('./data')) fs.mkdirSync('./data');
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({
        donors: [
            { id: 1, name: "John Shadow", bloodGroup: "O+", location: "NY Hospital", contact: "+1-666-0001", lastDonation: "2024-01-15", status: "Available" },
            { id: 2, name: "Jane Night", bloodGroup: "A+", location: "Dark Clinic", contact: "+1-666-0002", lastDonation: "2023-12-20", status: "Available" }
        ],
        requests: [
            { id: 1, patient: "Emergency", bloodGroup: "O+", units: 2, location: "City Hospital", status: "Urgent" }
        ]
    }, null, 2));
}

// Helper Functions
const readDB = () => JSON.parse(fs.readFileSync(DATA_FILE));
const writeDB = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

// Routes
app.get('/api/donors', (req, res) => {
    const db = readDB();
    res.json(db.donors);
});

app.get('/api/donors/:id', (req, res) => {
    const db = readDB();
    const donor = db.donors.find(d => d.id === parseInt(req.params.id));
    res.json(donor || {});
});

app.post('/api/donors', (req, res) => {
    const db = readDB();
    const newDonor = { id: Date.now(), ...req.body };
    db.donors.push(newDonor);
    writeDB(db);
    res.status(201).json(newDonor);
});

app.get('/api/requests', (req, res) => {
    const db = readDB();
    res.json(db.requests);
});

app.post('/api/requests', (req, res) => {
    const db = readDB();
    const newRequest = { id: Date.now(), ...req.body };
    db.requests.push(newRequest);
    writeDB(db);
    res.status(201).json(newRequest);
});

// Serve Frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`🩸 BloodLink Backend running on http://localhost:${PORT}`);
    console.log(`📱 Frontend: http://localhost:${PORT}`);
});