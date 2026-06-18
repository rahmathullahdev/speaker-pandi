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

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

async function checkPlayback() {
  console.log('Fetching playback_state...');
  const { data: rows, error: fetchErr } = await supabase
    .from('playback_state')
    .select('*, songs(*)');
  
  if (fetchErr) {
    console.error('Fetch error:', fetchErr);
    process.exit(1);
  }
  
  console.log('Current playback_state rows:', JSON.stringify(rows, null, 2));

  if (rows && rows.length > 0) {
    const row = rows[0];
    console.log('Testing update status to PLAY...');
    const { data: updated, error: updateErr } = await supabase
      .from('playback_state')
      .update({
        status: 'PLAY',
        updated_at: new Date().toISOString()
      })
      .eq('id', row.id)
      .select();
    
    if (updateErr) {
      console.error('Update error:', updateErr);
    } else {
      console.log('Update success:', JSON.stringify(updated, null, 2));
    }
  } else {
    console.log('No rows found in playback_state.');
  }
}

checkPlayback();
