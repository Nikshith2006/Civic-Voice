const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

const uploadDir = path.join(__dirname, 'uploads');
const issuesFile = path.join(__dirname, 'issues.json');
const usersFile = path.join(__dirname, 'users.json');

// Ensure required directories and JSON files exist
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}
if (!fs.existsSync(issuesFile)) {
    fs.writeFileSync(issuesFile, '[]', 'utf8');
}
if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, '[]', 'utf8');
}

// Helper functions to read/write JSON safely
function readJSON(filePath) {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data || '[]');
    } catch (err) {
        console.error(`Error reading ${filePath}:`, err);
        return [];
    }
}

function writeJSON(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Multer setup with image-only validation and 5 MB limit
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname) || '.png';
        cb(null, 'issue-photo-' + Date.now() + ext);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype && file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed.'));
        }
    }
});

// Load existing data
let users = readJSON(usersFile);
let issues = readJSON(issuesFile);
let nextUserId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;
let nextIssueId = issues.reduce((max, i) => Math.max(max, Number(i.id) || 0), 0) + 1;

// API: Register a user
app.post('/api/register', (req, res) => {
    const { username, email, phone } = req.body;

    if (!username || !email || !phone) {
        return res.status(400).json({ error: 'Username, email, and phone are required.' });
    }

    const newUser = {
        id: nextUserId++,
        username: String(username).trim(),
        email: String(email).trim(),
        phone: String(phone).trim()
    };

    users.push(newUser);
    writeJSON(usersFile, users);
    res.status(200).json({ message: 'Registration successful!', userId: newUser.id });
});

// API: Report a new civic issue
app.post('/api/issue', upload.single('image'), (req, res) => {
    const { description, location, category, username } = req.body;

    if (!description || !location || !category || !username) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    const newIssue = {
        id: nextIssueId++,
        username: String(username).trim(),
        description: String(description).trim(),
        location: String(location).trim(),
        category: String(category).trim(),
        photo: req.file ? `/uploads/${req.file.filename}` : null,
        timestamp: Date.now(),
        status: 'pending',
        upvotes: 0,
        downvotes: 0,
        votedUsers: []
    };

    issues.push(newIssue);
    writeJSON(issuesFile, issues);
    res.status(200).json({ message: 'Issue submitted successfully! A moderator will review it shortly.' });
});

// API: Get approved issues
app.get('/api/issues/approved', (req, res) => {
    const approvedIssues = issues.filter(issue => issue.status === 'approved');
    res.status(200).json(approvedIssues);
});

// API: Get pending issues
app.get('/api/issues/pending', (req, res) => {
    const pendingIssues = issues.filter(issue => issue.status === 'pending');
    res.status(200).json(pendingIssues);
});

// API: Approve an issue
app.post('/api/approve/:id', (req, res) => {
    const issueId = parseInt(req.params.id, 10);
    const issueToUpdate = issues.find(issue => issue.id === issueId);

    if (!issueToUpdate) {
        return res.status(404).json({ error: 'Issue not found.' });
    }

    issueToUpdate.status = 'approved';
    writeJSON(issuesFile, issues);
    res.status(200).json({ message: `Issue ${issueId} approved successfully.` });
});

// API: Reject an issue
app.post('/api/reject/:id', (req, res) => {
    const issueId = parseInt(req.params.id, 10);
    const issueToUpdate = issues.find(issue => issue.id === issueId);

    if (!issueToUpdate) {
        return res.status(404).json({ error: 'Issue not found.' });
    }

    issueToUpdate.status = 'rejected';
    writeJSON(issuesFile, issues);
    res.status(200).json({ message: `Issue ${issueId} rejected successfully.` });
});

// API: Vote on an approved issue
app.post('/api/vote/:id', (req, res) => {
    const issueId = parseInt(req.params.id, 10);
    const { voteType, userId } = req.body;

    if (!userId) {
        return res.status(400).json({ message: 'User ID is required to vote.' });
    }

    const issueToUpdate = issues.find(issue => issue.id === issueId);
    if (!issueToUpdate) {
        return res.status(404).json({ message: 'Issue not found.' });
    }

    if (issueToUpdate.votedUsers.includes(userId)) {
        return res.status(409).json({ message: 'You have already voted on this issue.' });
    }

    if (voteType === 'upvote') {
        issueToUpdate.upvotes++;
    } else if (voteType === 'downvote') {
        issueToUpdate.downvotes++;
    } else {
        return res.status(400).json({ message: 'Invalid vote type.' });
    }

    issueToUpdate.votedUsers.push(userId);
    writeJSON(issuesFile, issues);
    res.status(200).json({ message: 'Vote submitted successfully.' });
});

// Multer error handler
app.use((err, req, res, next) => {
    if (err) {
        return res.status(400).json({ error: err.message || 'Upload error.' });
    }
    next();
});

// Serve HTML files and uploads
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/moderator.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'moderator.html'));
});

app.use('/uploads', express.static(uploadDir));

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});