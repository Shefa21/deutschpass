/* config.js - optional cross-device sync.
 *
 * Leave these empty and the app behaves exactly as before: everything local,
 * no account, no network. Fill them in and an "Konto" section appears in the
 * settings, letting you sign up and carry your progress between devices.
 *
 * Setup takes about five minutes - see the "Sync across devices" section of
 * the README for the click-by-click version and the SQL to paste.
 *
 * Is it safe to commit these to a public repo?  Yes, for the anon key.  It is
 * designed to be shipped in a browser and is useless on its own: the database
 * uses row-level security, so a request can only ever touch the row belonging
 * to the signed-in user.  Never put the *service_role* key here - that one
 * bypasses row-level security entirely.
 */
window.GG = window.GG || {};
GG.config = {
  supabaseUrl: '',   /* e.g. "https://abcdefghijklm.supabase.co" */
  supabaseKey: ''    /* the "anon" / "publishable" key, never service_role  */
};
