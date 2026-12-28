/**
 * Local default configuration (copied from config.example.js).
 * Configure Supabase or Firebase here before publishing to GitHub Pages.
 */
window.SURPRISE_CONFIG = {
  authProvider: 'demo',

  demo: {
    username: 'Rithika',
    // SHA-256 hash for casual local/demo gate (NOT production-secure on GitHub Pages)
    passwordHash: '5f25a0736a21dbfb45f8acd725c0a07ba8399f3176c82e944b714d175fff8f88'
  },

  supabase: {
    url: 'https://YOUR_PROJECT_ID.supabase.co',
    anonKey: 'YOUR_SUPABASE_ANON_KEY',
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
