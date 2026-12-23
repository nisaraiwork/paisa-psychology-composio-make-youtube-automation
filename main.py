# Ye main file hai. Ye 4 steps ek ek karke chalati hai: script -> voice -> video -> upload.
# Upload se pehle ye hamesha aap se ijazat leti hai.
#
# 1 Short banane ke liye:  python main.py
# 3 Shorts banane ke liye: python main.py 3

import json
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from dotenv import load_dotenv

from scripts.create_video import create_video
from scripts.generate_script import generate_script
from scripts.generate_voice import generate_voice
from scripts.upload_youtube import connect_youtube, is_scheduled, upload_video

ROOT = Path(__file__).resolve().parent
UPLOAD = ROOT / "upload"

# Har Short ki ek "ticket" file hoti hai: upload/<id>.json. Us ka status:
#   DRAFT          kaam chal raha hai, agli dafa yahin se aage chalega
#   REJECTED       aap ne mana kiya, ya voice bohat lambi thi
#   CHECK_YOUTUBE  upload shuru hua magar pakka nahi, YouTube Studio me khud dekho
#   SCHEDULED      YouTube ne confirm kiya ke video schedule hai


def load_tickets():
    files = sorted(UPLOAD.glob("short-*.json"))
    return [json.loads(file.read_text(encoding="utf-8")) for file in files]


def save_ticket(ticket):
    text = json.dumps(ticket, indent=2, ensure_ascii=False)
    (UPLOAD / f"{ticket['id']}.json").write_text(text, encoding="utf-8")


def write_log(message):
    with open(UPLOAD / "log.txt", "a", encoding="utf-8") as file:
        file.write(f"{datetime.now():%Y-%m-%d %H:%M:%S} {message}\n")


def next_free_slot(settings, tickets):
    """Agla khali time dhundo (7am, 2pm, 7pm). Jawab UTC me hai kyunke YouTube UTC leta hai."""
    zone = ZoneInfo(settings["timezone"])
    now = datetime.now(zone)
    used = [ticket.get("publish_at") for ticket in tickets]

    day = now.date()
    while True:
        for slot in settings["schedule"]:
            hour, minute = map(int, slot.split(":"))
            local = datetime(day.year, day.month, day.day, hour, minute, tzinfo=zone)
            publish_at = local.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
            # Kam az kam 30 minute baaki hon, taake YouTube video process kar le
            if local > now + timedelta(minutes=30) and publish_at not in used:
                return publish_at, f"{local:%d %b %Y, %I:%M %p} ({settings['timezone']})"
        day += timedelta(days=1)


def make_one_short(settings):
    """Ek Short banao. Aakhir me us ka status wapas do."""
    tickets = load_tickets()
    drafts = [ticket for ticket in tickets if ticket["status"] == "DRAFT"]

    # STEP 1: Script (adhoora Short mile to usi ko poora karo)
    if drafts:
        ticket = drafts[0]
        print(f"\nAdhoora Short mila, wahin se aage: {ticket['id']}")
    else:
        print("\nStep 1/4: Script ban raha hai...")
        old_titles = [t["script"]["title"] for t in tickets]
        ticket = {
            "id": f"short-{datetime.now():%Y%m%d-%H%M%S}",
            "status": "DRAFT",
            "script": generate_script(settings, old_titles),
        }
        save_ticket(ticket)

    script = ticket["script"]
    voice_file = ROOT / "voice" / f"{ticket['id']}.mp3"
    video_file = ROOT / "videos" / f"{ticket['id']}.mp4"

    # STEP 2: Voice
    if "words" not in ticket:
        print("Step 2/4: Voice ban rahi hai...")
        ticket["words"] = generate_voice(settings, f"{script['hook']} {script['body']}", voice_file)
        seconds = ticket["words"][-1]["end"]
        if seconds > settings["video"]["max_seconds"]:
            ticket["status"] = "REJECTED"
            save_ticket(ticket)
            raise RuntimeError(f"Voice {seconds:.0f} second ki hai, bohat lambi. Dobara chalao, naya script banega.")
        save_ticket(ticket)

    # STEP 3: Video
    if not ticket.get("video_done"):
        print("Step 3/4: Video ban rahi hai...")
        create_video(settings, voice_file, ticket["words"], video_file)
        ticket["video_done"] = True
        save_ticket(ticket)

    # IJAZAT: aap ke "yes" ke baghair kuch upload nahi hota
    hook_end = ticket["words"][len(script["hook"].split()) - 1]["end"]
    print(f"\nTitle:  {script['title']}")
    print(f"Script: {script['hook']} {script['body']}")
    print(f"Hook {hook_end:.1f} second me khatam hota hai" + (" (3 se zyada!)" if hook_end > 3 else ""))
    print(f"Pehle ye video khud dekho: {video_file}")
    answer = input("Upload karun? yes = upload, no = reject, Enter = baad me: ").strip().lower()
    if answer == "no":
        ticket["status"] = "REJECTED"
        save_ticket(ticket)
        return ticket["status"]
    if answer != "yes":
        return ticket["status"]

    # STEP 4: Upload
    print("Step 4/4: YouTube par upload ho rahi hai...")
    youtube = connect_youtube()
    ticket["publish_at"], nice_time = next_free_slot(settings, load_tickets())
    # Status pehle badalte hain, taake internet toote to ek video 2 dafa upload na ho
    ticket["status"] = "CHECK_YOUTUBE"
    save_ticket(ticket)
    ticket["video_id"] = upload_video(youtube, settings, video_file, script, ticket["publish_at"])
    save_ticket(ticket)

    if not is_scheduled(youtube, ticket["video_id"], ticket["publish_at"]):
        raise RuntimeError(f"Upload hui magar schedule confirm nahi hua. Video ID: {ticket['video_id']}")
    ticket["status"] = "SCHEDULED"
    save_ticket(ticket)
    print(f"Confirm: https://youtu.be/{ticket['video_id']} schedule hai {nice_time}")
    return ticket["status"]


def print_report():
    print("\n--- REPORT ---")
    tickets = load_tickets()
    for status in ["SCHEDULED", "CHECK_YOUTUBE", "DRAFT", "REJECTED"]:
        ids = [ticket["id"] for ticket in tickets if ticket["status"] == status]
        print(f"{status}: {len(ids)} {ids[-5:]}")


def main():
    load_dotenv(ROOT / ".env")
    settings = json.loads((ROOT / "config" / "settings.json").read_text(encoding="utf-8"))
    how_many = int(sys.argv[1]) if len(sys.argv) > 1 else 1

    try:
        for _ in range(how_many):
            status = make_one_short(settings)
            write_log(status)
            if status == "DRAFT":  # aap ne "baad me" kaha
                break
    except Exception as error:
        write_log(f"FAILED {error}")
        print(f"\nFAILED: {error}")
        print_report()
        sys.exit(1)
    print_report()


if __name__ == "__main__":
    main()
