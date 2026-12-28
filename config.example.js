/**
 * Rithika's Birthday Surprise — Configuration Template
 *
 * SETUP INSTRUCTIONS:
 * 1. Copy this file to `config.js` in the project root.
 * 2. Choose your real authentication provider: 'supabase' or 'firebase'.
 * 3. Fill in ONLY your public client configuration (URL + anon key / Web API key).
 *    NEVER place passwords, private secrets, or Supabase service_role keys here.
 * 4. Create Rithika's login account inside your Supabase or Firebase dashboard
 *    and disable public sign-ups so nobody else can register.
 *
 * Leaving authProvider as 'demo' (or leaving placeholder values) activates
 * Preview Mode, which is NOT production-secure.
 */
window.SURPRISE_CONFIG = {
  // Options: 'supabase' | 'firebase' | 'demo'
  authProvider: 'demo',

  // Optional local/casual demo gate (NOT production-secure on static hosting)
  demo: {
    username: 'Rithika',
    // Set either a SHA-256 hash (`passwordHash`) or configure Supabase/Firebase below
    passwordHash: ''
  },

  supabase: {
    url: 'https://YOUR_PROJECT_ID.supabase.co',
    anonKey: 'YOUR_SUPABASE_ANON_KEY',
    // Optional friendly username-to-email mapping so Rithika can sign in
    // using a simple username (e.g. "rithika") instead of an email address.
    // Never store passwords here!
    usernameMap: {
      rithika: 'rithika@example.com'
    }
  },

  firebase: {
    apiKey: 'YOUR_FIREBASE_WEB_API_KEY',
    authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
    projectId: 'YOUR_PROJECT_ID',
    usernameMap: {
      rithika: 'rithika@example.com'
    }
  },

  music: {
    src: 'assets/music/romantic-song.mp3',
    title: 'Our Song',
    autoplayOnLogin: true
  }
};
