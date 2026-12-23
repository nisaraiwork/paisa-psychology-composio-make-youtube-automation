# Ye file video ko title, description aur hashtags ke sath YouTube par upload karti hai.
# Video PRIVATE upload hoti hai aur schedule time par YouTube usay khud public karta hai.

import os

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload


def connect_youtube():
    """.env ki OAuth keys se YouTube se judo."""
    names = ["YOUTUBE_CLIENT_ID", "YOUTUBE_CLIENT_SECRET", "YOUTUBE_REFRESH_TOKEN"]
    missing = [name for name in names if not os.getenv(name)]
    if missing:
        raise RuntimeError(f".env me ye keys khali hain: {missing}")

    login = Credentials(
        token=None,
        client_id=os.getenv("YOUTUBE_CLIENT_ID"),
        client_secret=os.getenv("YOUTUBE_CLIENT_SECRET"),
        refresh_token=os.getenv("YOUTUBE_REFRESH_TOKEN"),
        token_uri="https://oauth2.googleapis.com/token",
    )
    login.refresh(Request())  # keys ghalat hon to yahin error aa jaye
    return build("youtube", "v3", credentials=login)


def upload_video(youtube, settings, video_file, script, publish_at):
    """Video upload karo aur video ID wapas do. publish_at UTC time hai."""
    description = f"{script['description']}\n\n{' '.join(script['hashtags'])}"
    request = youtube.videos().insert(
        part="snippet,status",
        body={
            "snippet": {
                "title": script["title"],
                "description": description,
                "tags": [tag.lstrip("#") for tag in script["hashtags"]],
                "categoryId": settings["youtube"]["category_id"],
            },
            "status": {
                "privacyStatus": "private",
                "publishAt": publish_at,
                "selfDeclaredMadeForKids": False,
                "containsSyntheticMedia": settings["youtube"]["ai_content_disclosure"],
            },
        },
        media_body=MediaFileUpload(str(video_file), mimetype="video/mp4", resumable=True),
    )
    return request.execute()["id"]


def is_scheduled(youtube, video_id, publish_at):
    """YouTube se dobara pucho: kya video waqai sahi time par schedule hai?"""
    items = youtube.videos().list(part="status", id=video_id).execute().get("items", [])
    if not items:
        return False
    status = items[0]["status"]
    # Pehle 19 letters = tareekh aur time, misal 2026-01-31T02:00:00
    same_time = status.get("publishAt", "")[:19] == publish_at[:19]
    return status["privacyStatus"] == "private" and same_time
