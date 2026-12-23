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

## Windows setup (one time, for beginners)

Do the steps in order. After each step, check that you see the "You should see" result.

### Step 1: Install Python

1. Open https://www.python.org/downloads/ and download Python 3.12 or newer.
2. Open the downloaded file.
3. **Important:** tick the box **"Add python.exe to PATH"** at the bottom.
4. Click **Install Now** and wait until it finishes.

### Step 2: Open PowerShell

PowerShell is the window where you type commands.

1. Press the **Windows** key.
2. Type `powershell` and press Enter.
3. Copy this, paste it in the window (right-click pastes) and press Enter:
   ```
   python --version
   ```

You should see something like `Python 3.12.4`.
If the Microsoft Store opens or you see an error, install Python again and tick the PATH box.

### Step 3: Install FFmpeg

FFmpeg is the free tool that makes the video.

1. In PowerShell, run:
   ```
   winget install Gyan.FFmpeg
   ```
2. If it asks a question, type `Y` and press Enter.
3. **Close PowerShell and open it again.** Without this, Windows cannot find FFmpeg.
4. Check both tools:
   ```
   ffmpeg -version
   ffprobe -version
   ```

You should see a version number for both.

### Step 4: Download this project

1. On the GitHub page of this project, click the green **Code** button, then **Download ZIP**.
2. Open your Downloads folder, right-click the ZIP file and choose **Extract All**.
3. Open the extracted folder until you can see the file `main.py`.
4. Click the address bar at the top of that folder window, type `powershell` and press Enter.
   A new PowerShell window opens in the right folder.
5. Check it:
   ```
   dir main.py
   ```

You should see `main.py` in the list. Use this window for all the next steps.

### Step 5: Install the Python packages

```
python -m pip install -r requirements.txt
```

This can take a few minutes. You should see `Successfully installed ...` at the end.

### Step 6: Make your .env file

`.env` is a private file on your computer. It holds your keys.

1. Make the file from the example:
   ```
   copy .env.example .env
   ```
2. Open it:
   ```
   notepad .env
   ```
3. Paste each key right after the `=` sign, with no spaces and no quotes. Example with a fake key:
   ```
   ELEVENLABS_API_KEY=this-is-a-fake-example
   ```
4. Press **Ctrl + S** to save, then close Notepad.

The comment above each key says where to get it.
For the first test you only need the Claude and ElevenLabs keys.
For the YouTube keys, follow [docs/YOUTUBE_KEYS.md](docs/YOUTUBE_KEYS.md).

**Never send your `.env` file or your keys to anyone.**

### Step 7: Add background images

Put your own jpg or png images in the folder `videos\backgrounds`.
One is picked at random for each video. Use only images you made or have the right to use.
With no image, the video gets a plain blue background.

### Step 8: Make your first test Short

Follow [TEST_CHECKLIST.md](TEST_CHECKLIST.md).

### Mac or Linux

The steps are the same, but install FFmpeg with `brew install ffmpeg` (Mac) or
`sudo apt install ffmpeg` (Ubuntu), use `python3`, and use `cp` in place of `copy`.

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
