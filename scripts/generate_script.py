# Ye file Claude AI se 60 second ke Short ka script likhwati hai.
# Pehla jumla "hook" hota hai: itna chota ke pehle 3 second me bola ja sake.

import os

import anthropic
from pydantic import BaseModel


# Claude ka jawab hamesha isi shakal me aayega
class ShortScript(BaseModel):
    title: str
    hook: str
    body: str
    description: str
    hashtags: list[str]


def make_prompt(settings, old_titles):
    rules = settings["script"]
    return f"""You write YouTube Shorts for the channel "{settings['channel_name']}".
Niche: {settings['niche']}
Language: {settings['language']}. Use simple words and Latin letters only.

Write 1 original Short:
- hook: one sentence, maximum {rules['max_hook_words']} words. It is spoken in the first 3 seconds, so it must create curiosity.
- body: continues after the hook. One small everyday story, one clear money lesson, one question at the end.
- hook + body together: {rules['min_words']} to {rules['max_words']} words (under 60 seconds when spoken).
- title: under 80 characters.
- description: 2 short sentences.
- hashtags: 3 to 5, each starting with #, including #shorts.
- No profit promises, no made-up statistics or studies, no copied text, no emojis in hook or body.

Do not repeat these old topics: {old_titles}"""


def find_problems(script, settings, old_titles):
    """Script check karo. Khali list ka matlab: sab theek hai."""
    rules = settings["script"]
    problems = []

    word_count = len(f"{script.hook} {script.body}".split())
    if not rules["min_words"] <= word_count <= rules["max_words"]:
        problems.append(f"script me {word_count} words hain")
    if not 1 <= len(script.hook.split()) <= rules["max_hook_words"]:
        problems.append("hook 3 second ke liye lamba (ya khali) hai")
    if not 1 <= len(script.title) <= 100:
        problems.append("title khali hai ya 100 letters se lamba hai")
    if script.title.lower() in [title.lower() for title in old_titles]:
        problems.append("ye title pehle ban chuka hai")

    all_text = f"{script.title} {script.hook} {script.body} {script.description}".lower()
    for phrase in rules["banned_phrases"]:
        if phrase in all_text:
            problems.append(f"mana kiya hua lafz mila: {phrase}")
    return problems


def generate_script(settings, old_titles):
    """Naya script banao. Ghalat ho to 3 dafa tak koshish karo."""
    client = anthropic.Anthropic()  # ANTHROPIC_API_KEY .env se khud aati hai
    problems = []

    for attempt in range(1, 4):
        prompt = make_prompt(settings, old_titles)
        if problems:
            prompt += f"\n\nYour last try was rejected: {problems}. Fix these problems."

        response = client.messages.parse(
            model=os.getenv("ANTHROPIC_MODEL") or "claude-sonnet-5-5",
            max_tokens=16000,
            messages=[{"role": "user", "content": prompt}],
            output_format=ShortScript,
        )
        if response.stop_reason != "end_turn":
            raise RuntimeError(f"Claude ne script poora nahi kiya: {response.stop_reason}")

        script = response.parsed_output
        problems = find_problems(script, settings, old_titles)
        if not problems:
            return script.model_dump()
        print(f"  Koshish {attempt} reject hui: {problems}")

    raise RuntimeError(f"3 koshish ke baad bhi script theek nahi bana: {problems}")
