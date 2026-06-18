const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Parse .env.local
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split(/\r?\n/).forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = match[2] || '';
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
    env[match[1]] = value;
  }
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false
  }
});

async function checkAuthUpdate() {
  console.log('Logging in as admin@store.com...');
  const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
    email: 'admin@store.com',
    password: 'AdminPassword123!'
  });

  if (authErr) {
    console.error('Auth error:', authErr.message);
    process.exit(1);
  }

  console.log('Auth success. User ID:', authData.user.id);
  console.log('User metadata:', authData.user.user_metadata);

  // Set the Authorization header/session on client
  console.log('Fetching playback_state as admin...');
  const { data: rows, error: fetchErr } = await supabase
    .from('playback_state')
    .select('id, status, current_song_id');

  if (fetchErr) {
    console.error('Fetch error:', fetchErr.message);
    process.exit(1);
  }

  console.log('Playback state rows:', rows);

  if (rows && rows.length > 0) {
    const row = rows[0];
    console.log('Attempting to update playback_state as admin...');
    const { data: updated, error: updateErr } = await supabase
      .from('playback_state')
      .update({
        status: 'PAUSE',
        updated_at: new Date().toISOString()
      })
      .eq('id', row.id)
      .select();

    if (updateErr) {
      console.error('❌ Update failed:', updateErr.message, updateErr.details);
    } else {
      console.log('✅ Update success!', updated);
    }
  }
}

checkAuthUpdate();
