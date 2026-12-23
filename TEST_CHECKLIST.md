<!-- Ye file pehla test Short banane ki checklist hai. -->
# Pehla Test Short: Checklist

Upar se neeche chalo. Jo ho jaye us me `[x]` likho. Koi step fail ho to wahin ruk jao aur
"Error aaye to kya bhejna hai" dekho.

## A. Shuru karne se pehle

- [ ] `python --version` 3.10 ya us se upar dikhata hai
- [ ] `ffmpeg -version` aur `ffprobe -version` dono chalte hain
- [ ] `python -m pip install -r requirements.txt` bina error ke poora hua
- [ ] `.env` file bani hui hai
- [ ] `.env` me `ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY` aur `ELEVENLABS_VOICE_ID` bhare hue hain
- [ ] `videos/backgrounds/` me kam az kam 1 apni image hai
- [ ] Claude aur ElevenLabs account me credit hai (har test me thora kharcha hota hai)

## B. Test 1: Video banao, upload NAHI

1. Project folder me PowerShell kholo aur likho:
   ```
   python main.py
   ```
2. Jab `Upload karun?` aaye to sirf **Enter** dabao. Kuch upload nahi hoga.

- [ ] Step 1, 2 aur 3 bina error ke chale
- [ ] `voice` folder me mp3 bani
- [ ] `videos` folder me mp4 bani
- [ ] Report me `DRAFT: 1` likha hai

## C. Video khud dekho

- [ ] Hook 3 second ke andar khatam hota hai (program ye time khud bhi dikhata hai)
- [ ] Voice saaf hai aur Roman Urdu sahi bolti hai
- [ ] Subtitles voice ke sath chalte hain aur spelling theek hai
- [ ] Video khari (9:16) hai aur 60 second se kam hai
- [ ] Image kati hui ya dhundli nahi lagti
- [ ] Script me koi jhoota daawa, ghalat fact ya munafe ka wada nahi hai
- [ ] Image aap ki apni hai ya aap ke paas us ka haq hai

Pasand na aaye to `python main.py` dobara chalao aur `no` likho.

## D. Test 2: Pehla upload

Pehle [docs/YOUTUBE_KEYS.md](docs/YOUTUBE_KEYS.md) se YouTube ki 3 keys `.env` me dalo.

**Dhyan:** `yes` likhne ke baad video schedule time par **public** ho jayegi.
Sirf wo video upload karo jo aap waqai dikhana chahte ho.

1. `python main.py` chalao. Wahi video dobara aayegi.
2. `yes` likho.

- [ ] Program ne `Confirm: https://youtu.be/...` likha
- [ ] Report me `SCHEDULED: 1` likha hai
- [ ] YouTube Studio me video sahi channel par hai
- [ ] Studio me sahi tareekh aur time hai (7am, 2pm ya 7pm Pakistan time)
- [ ] Title, description aur hashtags theek hain
- [ ] Schedule time ke baad video waqai public hui (private rahe to mujhe batao)

Ye sab theek ho, tab hi `python main.py 3` se rozana 3 Shorts banao.

## Error aaye to kya bhejna hai

Ye 5 cheezein copy karke bhejo:

1. Kaunsa step tha (misal: `Step 2/4`)
2. PowerShell ki aakhri 20 lines, khaas kar `FAILED:` wali line
3. `upload/log.txt` ki aakhri 5 lines
4. In commands ka jawab:
   ```
   python --version
   ffmpeg -version
   ```
   (`ffmpeg` ki sirf pehli line)
5. Aap ne aakhri baar kya badla tha

### Ye kabhi mat bhejo

- `.env` file ya us ka screenshot
- Koi API key, password, Client Secret ya Refresh Token

Bhejne se pehle text parho. Key nazar aaye to us ki jagah `XXXX` likh do.

## Aam errors

| Kya dikhta hai | Kya karo |
|---|---|
| `python is not recognized` | Python dobara install karo aur "Add python.exe to PATH" par tick lagao |
| `No module named ...` | `python -m pip install -r requirements.txt` chalao |
| `The system cannot find the file specified` / `[WinError 2]` | FFmpeg nahi mila. Install karke PowerShell band karo, dobara kholo |
| `ElevenLabs error 401` | `ELEVENLABS_API_KEY` ghalat hai ya us ko ijazat nahi |
| `ElevenLabs error 402` ya `quota` | ElevenLabs ka credit ya plan check karo, ya koi aur voice lo |
| `authentication` ya `invalid x-api-key` | `ANTHROPIC_API_KEY` ghalat hai |
| `credit balance is too low` | Claude account me credit dalo |
| `invalid_grant` | YouTube ka Refresh Token dobara banao |
| Report me `CHECK_YOUTUBE` | Pehle YouTube Studio dekho. Dobara upload karne se pehle README ka "Safety" hissa parho |
