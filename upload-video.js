const cloudinary = require('./cloudinary-config');
const { waitForTags } = require('./lib/wait-for-tags');

const VIDEO_PATH = '/Users/princess/Downloads/video.mp4';

async function main() {
  const result = await cloudinary.uploader.upload(VIDEO_PATH, {
    resource_type: 'video',
    categorization: 'google_video_tagging',
    auto_tagging: 0.5, // minimum confidence score (0-1) for a detected tag to be applied
    upload_preset: 'tiktok_videos', // optional, if you have a specific upload preset
  });

  console.log('Upload successful!');
  console.log('Video URL:', result.secure_url);

  const tags = await waitForTags(result.public_id);
  console.log('Tags:', tags);
}

main().catch(error => {
  console.error('Upload failed:', error);
});
