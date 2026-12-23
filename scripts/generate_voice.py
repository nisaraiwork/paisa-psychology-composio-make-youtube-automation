# Ye file script ko ElevenLabs API se voice (mp3) me badalti hai.
# Sath me har lafz ka time bhi leti hai, taake subtitles voice ke sath chalein.

import base64
import os

import requests


def letters_to_words(alignment):
    """ElevenLabs har letter ka time deta hai. Hum letters jor kar words banate hain."""
    words = []
    current = None
    letters = zip(
        alignment["characters"],
        alignment["character_start_times_seconds"],
        alignment["character_end_times_seconds"],
    )
    for letter, start, end in letters:
        if letter.isspace():
            current = None  # space aayi, yani lafz khatam
        elif current is None:
            current = {"text": letter, "start": start, "end": end}
            words.append(current)
        else:
            current["text"] += letter
            current["end"] = end
    return words


def generate_voice(settings, text, voice_file):
    """mp3 save karo aur words ki list (time ke sath) wapas do."""
    api_key = os.getenv("ELEVENLABS_API_KEY")
    voice_id = os.getenv("ELEVENLABS_VOICE_ID")
    if not api_key or not voice_id:
        raise RuntimeError(".env me ELEVENLABS_API_KEY aur ELEVENLABS_VOICE_ID likho")

    response = requests.post(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps",
        params={"output_format": "mp3_44100_128"},
        headers={"xi-api-key": api_key},
        json={
            "text": text,
            "model_id": settings["voice"]["model_id"],
            "language_code": settings["voice"]["language_code"],
        },
        timeout=180,
    )
    if not response.ok:
        raise RuntimeError(f"ElevenLabs error {response.status_code}: {response.text[:300]}")

    data = response.json()
    if not data.get("alignment"):
        raise RuntimeError("ElevenLabs ne words ka time nahi diya, subtitles nahi ban sakte")

    voice_file.write_bytes(base64.b64decode(data["audio_base64"]))
    return letters_to_words(data["alignment"])
