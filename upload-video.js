const cloudinary = require('./cloudinary-config');

cloudinary.uploader.upload('path/to/video.mp4', {
  resource_type: 'video',
  upload_preset: 'your_preset_name', // auto-tagging preset
})
  .then(result => {
    console.log('Upload successful!');
    console.log('Video URL:', result.secure_url);
    console.log('Tags:', result.tags);
  })
  .catch(error => {
    console.error('Upload failed:', error);
  });
