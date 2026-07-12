# Cloudinary Node Auto-Tag Uploader

A Node.js project that uploads a video to [Cloudinary](https://cloudinary.com/) and tags it automatically using the [Google Video Intelligence](https://cloudinary.com/documentation/google_video_tagging_addon) add-on. Includes both a CLI script and a browser-based upload UI.

## Features

- Uploads a video file to Cloudinary (via CLI script or browser UI)
- Requests AI-based auto-tagging (`google_video_tagging`) on upload
- Polls the asset until tagging finishes, then shows the secure URL and generated tags
- Web UI: drag-and-drop upload with a video preview and tag chips

## Prerequisites

- [Node.js](https://nodejs.org/) (v14 or later recommended)
- A [Cloudinary account](https://cloudinary.com/users/register/free)
- The **Google Video Intelligence** add-on enabled on your plan (Dashboard → Add-ons). Check your remaining quota with the Admin API (`cloudinary.api.usage()` → `google_video_tagging.limit`/`.usage`) — free/trial plans typically have a small monthly cap.

## Installation

```bash
npm install
```

## Configuration

Credentials are loaded from environment variables via [dotenv](https://www.npmjs.com/package/dotenv) in [cloudinary-config.js](cloudinary-config.js). **Never commit real credentials to source control** — `.env` is already listed in `.gitignore`.

1. Copy the example file:

   ```bash
   cp .env.example .env
   ```

2. Fill in your credentials in `.env`:

   ```
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

You can find your cloud name, API key, and API secret on the [Cloudinary console dashboard](https://console.cloudinary.com/).

## Usage

### Web UI

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000), drag in a video (or click to choose one), and click **Upload & Tag**. The page uploads the file to a local Express server, which forwards it to Cloudinary, waits for tagging to finish, and returns the video URL and tags — shown as a video preview with tag chips below it. This can take up to a minute since tagging is asynchronous.

The server keeps your API secret out of the browser: uploads are proxied through `/api/upload` rather than uploaded directly from client-side JS.

### CLI script

1. Update `VIDEO_PATH` at the top of [upload-video.js](upload-video.js) to point at your video file.

2. Run the script:

   ```bash
   npm run upload
   ```

3. It prints the secure URL and generated tags once tagging completes:

   ```
   Upload successful!
   Video URL: https://res.cloudinary.com/.../video/upload/v.../video.mp4
   Tags: [ 'stage', 'night', 'performance art', ... ]
   ```

## Project Structure

```
.
├── cloudinary-config.js     # Cloudinary SDK configuration (reads from .env)
├── upload-video.js          # CLI: uploads a video and logs tags/URL
├── server.js                # Express server: POST /api/upload for the web UI
├── lib/
│   └── wait-for-tags.js     # Shared polling logic used by both entry points
├── public/                  # Static frontend served by server.js
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .env.example              # Template for required environment variables
└── package.json
```

## Notes

- Auto-tagging requires the `google_video_tagging` add-on to be enabled on your Cloudinary plan, and is invoked directly via the `categorization`/`auto_tagging` upload params (not an upload preset) — presets only apply static settings unless explicitly configured for categorization in the dashboard.
- `auto_tagging` is a confidence threshold (0–1); only detected tags scoring at or above it are attached to the asset. Lower it to get more (possibly noisier) tags.
- Video tagging is asynchronous — `result.tags` from the upload response itself will be empty. The script polls `cloudinary.api.resource()` with `categorization: true` and checks `info.categorization.google_video_tagging.status` until it's `"complete"`.
- The add-on has a limited monthly quota per plan (check via `cloudinary.api.usage()`) — each upload with `categorization: 'google_video_tagging'` consumes one use.
- `resource_type: 'video'` is required for video uploads; omit or change it for images.

## License

ISC
