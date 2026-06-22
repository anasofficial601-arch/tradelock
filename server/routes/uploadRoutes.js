const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('../utils/cloudinary');

// Configure Multer (Memory Storage)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// @desc    Upload an image to Cloudinary
// @route   POST /api/upload
// @access  Private (To be protected by authMiddleware in server.js)
router.post('/', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Upload stream to Cloudinary
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: 'tradelock_charts',
            },
            (error, result) => {
                if (error) {
                    console.error('Cloudinary Upload Error:', error);
                    return res.status(500).json({ message: 'Error uploading image' });
                }

                // Successful upload
                res.status(200).json({
                    imageUrl: result.secure_url,
                    publicId: result.public_id
                });
            }
        );

        // Pipe buffer to stream
        uploadStream.end(req.file.buffer);

    } catch (error) {
        console.error('Upload Route Error:', error);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
