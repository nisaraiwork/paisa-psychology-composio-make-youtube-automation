# Ye file background image + voice + subtitles ko jor kar 9:16 video (1080x1920) banati hai.
# Is ke liye computer me FFmpeg install hona chahiye.

import json
import random
import subprocess


def run(command, folder=None):
    """Command chalao. Fail ho to asli error dikhao."""
    result = subprocess.run(command, cwd=folder, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if result.returncode != 0:
        raise RuntimeError(f"{command[0]} fail hua: {result.stderr[-800:]}")
    return result.stdout


def get_info(file):
    """File ki lambai aur size maloom karo."""
    return json.loads(run([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration:stream=codec_type,width,height", "-of", "json", str(file),
    ]))


def subtitle_time(seconds):
    """Misal: 65.5 -> 0:01:05.50"""
    total = round(seconds * 100)
    return f"{total // 360000}:{total // 6000 % 60:02}:{total // 100 % 60:02}.{total % 100:02}"


def save_subtitles(settings, words, subtitle_file):
    """Words ko 4-4 ke group me likho (ASS subtitle format)."""
    video = settings["video"]
    size = video["words_per_subtitle"]
    groups = [words[i:i + size] for i in range(0, len(words), size)]

    lines = [
        "[Script Info]",
        "ScriptType: v4.00+",
        f"PlayResX: {video['width']}",
        f"PlayResY: {video['height']}",
        "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, "
        "BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV",
        # Safed text, kaala border, neeche se 600 pixel upar (YouTube buttons se door)
        "Style: Default,Arial,84,&H00FFFFFF,&H00000000,&H00000000,-1,1,6,0,2,100,100,600",
        "",
        "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    for group in groups:
        text = " ".join(word["text"] for word in group).replace("{", "(").replace("}", ")")
        start = subtitle_time(group[0]["start"])
        end = subtitle_time(group[-1]["end"])
        lines.append(f"Dialogue: 0,{start},{end},Default,,0,0,0,,{text}")
    subtitle_file.write_text("\n".join(lines) + "\n", encoding="utf-8")


def pick_background(settings, folder):
    """Koi ek image chuno. Image na ho to sada neela background lo."""
    images = [f for f in folder.iterdir() if f.suffix.lower() in (".jpg", ".jpeg", ".png")]
    if images:
        return ["-loop", "1", "-framerate", "30", "-i", str(random.choice(images))]
    print("  videos/backgrounds/ me image nahi mili, sada neela background use ho raha hai")
    video = settings["video"]
    return ["-f", "lavfi", "-i", f"color=c=0x0B1F4B:s={video['width']}x{video['height']}:r=30"]


def create_video(settings, voice_file, words, video_file):
    """Video banao, phir check karo ke size aur lambai theek hai."""
    video = settings["video"]
    width, height = video["width"], video["height"]
    seconds = float(get_info(voice_file)["format"]["duration"])

    subtitle_file = video_file.with_suffix(".ass")
    save_subtitles(settings, words, subtitle_file)

    # Image ko 9:16 me fit karo (extra hissa kaat do), phir subtitles lagao
    filters = (
        f"scale={width}:{height}:force_original_aspect_ratio=increase,"
        f"crop={width}:{height},setsar=1,ass={subtitle_file.name}"
    )
    run(
        ["ffmpeg", "-y"]
        + pick_background(settings, video_file.parent / "backgrounds")
        + ["-i", str(voice_file), "-map", "0:v", "-map", "1:a", "-vf", filters,
           "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac",
           "-t", f"{seconds:.2f}", str(video_file)],
        folder=video_file.parent,
    )
    check_video(settings, video_file)


def check_video(settings, video_file):
    """Quality check: size, lambai aur awaz."""
    video = settings["video"]
    info = get_info(video_file)
    sizes = [(s["width"], s["height"]) for s in info["streams"] if s["codec_type"] == "video"]
    has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
    seconds = float(info["format"]["duration"])

    if sizes != [(video["width"], video["height"])]:
        raise RuntimeError(f"Video ka size ghalat hai: {sizes}")
    if not has_audio:
        raise RuntimeError("Video me awaz nahi hai")
    if seconds > video["max_seconds"] + 0.5:
        raise RuntimeError(f"Video {seconds:.1f} second ki hai, bohat lambi")
