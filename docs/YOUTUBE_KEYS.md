<!-- Ye file batati hai ke YouTube ki 3 keys kaise banti hain. -->
# YouTube ki keys banana (step-by-step)

Aap ko 3 cheezein milengi: **Client ID**, **Client Secret** aur **Refresh Token**.
Teeno sirf apni `.env` file me likhni hain. Kisi ko bhejni nahi, screenshot bhi nahi.

Google kabhi kabhi buttons ke naam badal deta hai. Naam thora alag ho to milta julta button dekho.

## Hissa 1: Google project banao

1. https://console.cloud.google.com kholo. Usi Gmail se login karo jis par YouTube channel hai.
2. Upar project ke naam par click karo, phir **New Project**.
3. Naam likho: `paisa-psychology`. **Create** dabao, phir isi project ko select karo.

## Hissa 2: YouTube API on karo

1. Upar search me likho: `YouTube Data API v3`.
2. Usay kholo aur **Enable** dabao.

## Hissa 3: Login screen set karo

1. Search me likho: `Google Auth Platform`. Kholo aur **Get started** dabao.
2. App name: `Paisa Psychology`. Support email: apni email.
3. Audience: **External** chuno.
4. Contact email likho, shart qabool karo, **Create** dabao.
5. Left menu me **Audience** kholo. **Test users** me **Add users** dabao aur apni Gmail likho.

## Hissa 4: Client ID aur Client Secret lo

1. Left menu me **Clients** kholo, phir **Create client**.
2. Application type: **Web application**.
3. **Authorized redirect URIs** me **Add URI** dabao aur ye bilkul aise hi paste karo (aakhir me `/` nahi):
   ```
   https://developers.google.com/oauthplayground
   ```
4. **Create** dabao.
5. Client ID aur Client Secret ko `.env` me paste karo. Secret foran copy karo, baad me shayad dobara na dikhe:
   ```
   YOUTUBE_CLIENT_ID=
   YOUTUBE_CLIENT_SECRET=
   ```

## Hissa 5: Refresh Token lo

1. https://developers.google.com/oauthplayground kholo.
2. Upar right me gear (settings) dabao. **Use your own OAuth credentials** par tick lagao.
3. Apni Client ID aur Client Secret wahan paste karo. **Access type** `Offline` ho. Settings band karo.
4. Left side par **Input your own scopes** wale box me ye ek line paste karo:
   ```
   https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly
   ```
5. **Authorize APIs** dabao. Apni Gmail chuno, phir **sahi YouTube channel** chuno.
6. "Google hasn't verified this app" aaye to **Continue** dabao. Ye aap ki apni app hai.
7. Dono ijazatein do.
8. Wapas aa kar **Exchange authorization code for tokens** dabao.
9. **Refresh token** ko `.env` me paste karo (Access token nahi):
   ```
   YOUTUBE_REFRESH_TOKEN=
   ```

## Yaad rakho

- App "Testing" me ho to refresh token **7 din** baad band ho jata hai. Tab Hissa 5 dobara karo.
  Lamba chalane ke liye **Audience** me **Publish app** dabao, phir Hissa 5 se naya token lo.
- Koi key ghalti se kisi ko chali jaye to **Clients** me wo client delete karo aur nayi keys banao.

## Aam errors

| Error | Hal |
|---|---|
| `redirect_uri_mismatch` | Hissa 4 ka URI dobara check karo, bilkul same hona chahiye |
| `access_denied` | Hissa 3 me apni Gmail ko Test users me dalo |
| `invalid_grant` | Refresh token purana ya ghalat hai, Hissa 5 dobara karo |
| `invalid_client` ya `unauthorized_client` | Client ID ya Secret ghalat copy hua, ya token kisi aur client se bana |
