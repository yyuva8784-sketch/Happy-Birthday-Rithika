# Rithika's Birthday Surprise Website 💜

> **Created with love by Rithu ❤️**  
> A romantic, interactive, multi-page birthday surprise website with a dreamy purple & lavender aesthetic, persistent background music, photo memories gallery with lightbox, Tanglish love letter inside an animated envelope, interactive birthday cake & fireworks, and real authentication via Supabase or Firebase.

---

## ✨ Website Journey

1. **`index.html` — Secure Login**: Mysterious romantic lock screen protecting the surprise behind real authentication (Supabase Auth or Firebase Auth, with an explicit non-secure preview mode when unconfigured).
2. **`welcome.html` — Welcome Surprise**: Dreamy lavender welcome screen with animated heart, glowing stars, floating particles, and automatic background music start.
3. **`memories.html` — Our Little Memories**: Responsive photo gallery with hover animations, captions, and a smooth keyboard-accessible lightbox (`←` / `→` / `Esc`).
4. **`letter.html` — My Love Letter**: Interactive wax-sealed envelope that opens to reveal a Tanglish-only love letter with a typewriter animation on textured paper.
5. **`birthday.html` — Birthday Celebration**: Layered animated birthday cake with flickering candles you can blow out, fireworks, confetti, and a "Make a Birthday Wish ✨" reveal.
6. **`final-surprise.html` — Final Surprise**: Emotional closing message in natural Tanglish & English, glowing heart, star particles, and a "Replay Our Beautiful Journey" button.

---

## 📁 Project Structure

```text
├── index.html
├── welcome.html
├── memories.html
├── letter.html
├── birthday.html
├── final-surprise.html
├── css/
│   ├── style.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── auth.js
│   ├── navigation.js
│   ├── music.js
│   ├── gallery.js
│   ├── animations.js
│   └── birthday.js
├── assets/
│   ├── images/
│   │   ├── gallery/
│   │   └── decorations/
│   ├── music/
│   │   └── romantic-song.mp3
│   └── icons/
├── config.example.js
├── .gitignore
└── README.md
```

---

## 🔐 Setting Up Real Authentication (Recommended Before Publishing)

Because **GitHub Pages serves static files**, checking a password inside plain JavaScript is **not secure** (anyone can read the source code). This project supports real backend authentication through **Supabase Auth** (recommended) or **Firebase Authentication**.

> **Important Security Rules**
> - **Never** store passwords in HTML, CSS, JavaScript, or GitHub.
> - **Never** put a Supabase `service_role` key or Firebase Admin SDK credentials in `config.js`.
> - Disable public sign-ups in your auth provider so only the account you create for Rithika can sign in.

### Option A: Supabase Auth (Recommended)

1. Create a free project at [supabase.com](https://supabase.com/).
2. Go to **Authentication → Providers → Email** and make sure **Email** is enabled.
3. Go to **Authentication → Sign In / Up** (or **Settings → Auth**) and **disable "Allow new users to sign up"** so strangers cannot create accounts.
4. Go to **Authentication → Users → Add User → Create new user**, enter Rithika's email (for example `rithika@example.com`) and choose a strong secret password (you will share this password only with Rithika, never in code!).
5. Go to **Project Settings → API** and copy:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **anon / public key** (safe for browser use; never use `service_role`)
6. Copy `config.example.js` to `config.js` and update it:
   ```js
   window.SURPRISE_CONFIG = {
     authProvider: 'supabase',
     supabase: {
       url: 'https://YOUR_PROJECT_ID.supabase.co',
       anonKey: 'YOUR_SUPABASE_ANON_KEY',
       usernameMap: {
         rithika: 'rithika@example.com'
       }
     },
     // ...
   };
   ```
   With `usernameMap`, Rithika can simply type `rithika` (or her email) as the username!

### Option B: Firebase Authentication

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com/).
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Under **Authentication → Users**, click **Add user** to create Rithika's email & password.
4. In **Project Settings → General → Your apps (Web)**, copy your `apiKey`, `authDomain`, and `projectId`.
5. Set `authProvider: 'firebase'` and fill in the `firebase` section in `config.js`.

### Preview Mode Notice

If `config.js` is missing or left as `authProvider: 'demo'`, the login page displays a clear warning that **Preview Mode is active and not production-secure**. Always configure Supabase or Firebase before sharing the live link!

---

## 📸 Uploading Your Photographs

1. Place your photos inside `assets/images/gallery/` (for example `memory-1.jpg`, `memory-2.jpg`, etc.).
2. Open `js/gallery.js` and edit the `GALLERY_PHOTOS` array at the top of the file:
   ```js
   const GALLERY_PHOTOS = [
     {
       src: 'assets/images/gallery/memory-1.jpg',
       alt: 'Description of our photo',
       caption: 'Your custom caption here 💜'
     },
     // Add as many photos as you want!
   ];
   ```
3. You can also remove the placeholder `.svg` files once your real photos are added.

---

## 🎵 Uploading Your Romantic Background Music

1. Rename your chosen audio file to `romantic-song.mp3`.
2. Replace `assets/music/romantic-song.mp3` with your file.
3. Music starts automatically after login (respecting browser autoplay rules, with a one-tap play button in the top-right corner if a mobile browser requires interaction) and keeps playing smoothly across pages without restarting.

---

## 🚀 Publishing to GitHub Pages

1. Create a **private** or public GitHub repository and push all project files.
2. Note about `config.js`: `.gitignore` ignores `config.js` by default so you don't accidentally push unfinished settings. Before deploying to GitHub Pages:
   - Ensure `config.js` contains **only** public client values (`SUPABASE_URL` + `SUPABASE_ANON_KEY`, or Firebase Web `apiKey`) with public signups disabled, and either remove `config.js` from `.gitignore` (or generate `config.js` via GitHub Actions).
   - **Never** commit passwords or `service_role` keys.
3. In your GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
5. Wait ~1–2 minutes and open your `https://<username>.github.io/<repo-name>/` URL!

---

## 🧪 Local Testing

Because modern browsers restrict `fetch()` on `file://` URLs, test locally with any lightweight static server:

```bash
# Using Python
python -m http.server 8080

# Or using Node
npx serve .
```

Then open `http://localhost:8080` in your browser.
