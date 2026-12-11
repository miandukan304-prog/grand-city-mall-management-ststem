(function () {
  const SUPABASE_URL = 'https://vylcixbgcojgusfdrkdx.supabase.co/rest/v1/';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_7pn6wXWjpvSYGqqcINQw-A_PXo7aFTG';

  if (!window.supabase || !window.supabase.createClient) {
    console.error('Supabase library not loaded.');
    return;
  }

  window.mallSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );
})();
