const cloudinary = require('../cloudinary-config');

const POLL_INTERVAL_MS = 3000;
const POLL_TIMEOUT_MS = 60000;

// Google Video Intelligence tagging runs asynchronously, so tags aren't
// ready yet when the upload call resolves — poll the resource until done.
async function waitForTags(publicId) {
  const deadline = Date.now() + POLL_TIMEOUT_MS;

  while (Date.now() < deadline) {
    const resource = await cloudinary.api.resource(publicId, {
      resource_type: 'video',
      categorization: true,
    });
    const status = resource.info?.categorization?.google_video_tagging?.status;

    if (status === 'complete') return resource.tags;
    await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  throw new Error('Timed out waiting for video tagging to complete');
}

module.exports = { waitForTags };
