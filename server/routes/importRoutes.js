const express = require('express');
const router = express.Router();
const multer = require('multer');
const csv = require('csv-parser');
const stream = require('stream');

// Configure multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

// @desc    Upload and parse CSV file
// @route   POST /api/import/upload
// @access  Public (for now, can add auth later)
router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Check if file is CSV (basic mimetype check) - optional but recommended
        // Some browsers send application/vnd.ms-excel or text/csv
        // We can skip strict mimetype check for now or handle common ones, 
        // but let's trust the parsing process significantly. 
        // Just empty file check is mostly handled by req.file check above, 
        // but let's check buffer size strictly.
        if (req.file.size === 0) {
            return res.status(400).json({ message: 'File is empty' });
        }

        const results = [];
        const bufferStream = new stream.PassThrough();
        bufferStream.end(req.file.buffer);

        bufferStream
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => {
                res.status(200).json({
                    message: 'File parsed successfully',
                    data: results
                });
            })
            .on('error', (err) => {
                console.error('CSV Parsing Error:', err);
                res.status(500).json({ message: 'Error parsing CSV file' });
            });

    } catch (error) {
        console.error('Import Error:', error);
        res.status(500).json({ message: 'Server error during file upload' });
    }
});

module.exports = router;
