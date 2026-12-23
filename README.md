<!-- Ye file project ko simple English me samjhati hai. -->
# Paisa Psychology: YouTube Shorts Automation

This project makes YouTube Shorts about money psychology in Roman Urdu + English.
The plan is 3 Shorts a day: **7:00 AM, 2:00 PM and 7:00 PM** (Pakistan time).

> **Status:** the code is written, but it has not been run yet. Test it with one video first.

## How it works

| Step | File | What it does |
|---|---|---|
| 1 | `scripts/generate_script.py` | Claude writes a script of up to 60 seconds. The hook is 8 words or less, to fit the first 3 seconds. |
| 2 | `scripts/generate_voice.py` | ElevenLabs turns the script into a voice file. |
| 3 | `scripts/create_video.py` | FFmpeg joins image + voice + subtitles into a 1080x1920 video. |
| - | **You** | Watch the video and type `yes`. Without `yes`, nothing is uploaded. |
| 4 | `scripts/upload_youtube.py` | Uploads the video as private. YouTube makes it public at the next free time. |

`main.py` runs all the steps in this order.

## Folders

```
config/    settings (channel name, niche, schedule, language)
scripts/   the code for the 4 steps
voice/     voice files (mp3)
videos/    finished videos (mp4), and your images in videos/backgrounds/
upload/    one small file per Short (status, title, video ID) and log.txt
```

The older Node.js version is still in `src/`. Its guide is `docs/NODE_VERSION.md`.
Use only one version at a time: they do not know about each other's videos.

## Setup (one time)

1. Install Python 3.10 or newer, and FFmpeg. Check them:
   ```
   python --version
   ffmpeg -version
   ```
2. Install the packages:
   ```
   pip install -r requirements.txt
   ```
3. Make your `.env` file (on Windows use `copy` in place of `cp`):
   ```
   cp .env.example .env
   ```
4. Open `.env` and fill in your keys:

   | Name | Where to get it |
   |---|---|
   | `ANTHROPIC_API_KEY` | platform.claude.com, API keys |
   | `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID` | elevenlabs.io, API keys and Voices |
   | `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET` | Google Cloud Console: turn on "YouTube Data API v3", then create an OAuth client |
   | `YOUTUBE_REFRESH_TOKEN` | Google OAuth Playground, using your own client ID and secret |

   The YouTube token needs these two scopes:
   ```
   https://www.googleapis.com/auth/youtube.upload
   https://www.googleapis.com/auth/youtube.readonly
   ```
5. Put your own images (jpg or png) in `videos/backgrounds/`. One is picked at random for each video.
   Use only images you made or have the right to use.

## Daily use

Make 1 Short:
```
python main.py
```
Make 3 Shorts, one after another:
```
python main.py 3
```

You can do this once a day. YouTube publishes each video at its own time, so your computer does not need to stay on.

At the question "Upload karun?":

- `yes`: upload and schedule
- `no`: reject this Short
- Enter: decide later. The next run starts from this same Short.

## Safety

- Never put real keys in any file except `.env`. Git ignores `.env`.
- Every upload starts as private, and is checked on YouTube before the program says "Confirm".
- The AI content label is on (`ai_content_disclosure` in `config/settings.json`).
- If a Short has status `CHECK_YOUTUBE`, look in YouTube Studio. If the video is not there,
  open its file in `upload/` and change the status to `DRAFT` to try again.

## Good to know

- Google may keep videos from a new, unaudited API project private. Check that your first Short really goes public.
- If your Google OAuth app is in "Testing" mode, the refresh token stops working after 7 days.
- Listen to the first voice carefully. If Roman Urdu sounds wrong, try another voice, or change `voice` in `config/settings.json`.
