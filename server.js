const path = require('path');
const express = require('express');
const multer = require('multer');
const cloudinary = require('./cloudinary-config');
const { waitForTags } = require('./lib/wait-for-tags');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, file.mimetype.startsWith('video/'));
  },
});

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/upload', upload.single('video'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please choose a video file.' });
  }

  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          categorization: 'google_video_tagging',
          auto_tagging: 0.5,
        },
        (error, uploadResult) => (error ? reject(error) : resolve(uploadResult))
      );
      stream.end(req.file.buffer);
    });

    const tags = await waitForTags(result.public_id);
    res.json({ secure_url: result.secure_url, tags });
  } catch (error) {
    console.error('Upload failed:', error);
    res.status(500).json({ error: error.message || 'Upload failed.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
