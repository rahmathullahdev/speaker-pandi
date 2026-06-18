const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Parse .env.local
const envPath = path.join(__dirname, '..', '.env.local');
if (!fs.existsSync(envPath)) {
  console.error('.env.local file not found! Please make sure you have it in the root directory.');
  process.exit(1);
}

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

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function runSetup() {
  console.log('Connecting to Supabase...');
  
  // 1. Verify tables exist
  let shopsExist = false;
  try {
    const { error } = await supabase.from('shops').select('id').limit(1);
    if (error) throw error;
    shopsExist = true;
  } catch (err) {
    console.error('\n❌ ERROR: Cannot access the "shops" table.');
    console.log('Please make sure you have run the database schema SQL in the Supabase SQL Editor.');
    console.log('You can find the SQL schema in the README.md file.');
    process.exit(1);
  }

  console.log('✅ Connected. Database tables found.');

  // 2. Insert/Get Shops
  console.log('\nChecking shops...');
  const shopNames = ['Shop 1 (Main Street)', 'Shop 2 (Mall Branch)'];
  const shops = [];

  for (const name of shopNames) {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .eq('name', name);
    
    if (error) {
      console.error(`Error querying shop ${name}:`, error.message);
      continue;
    }

    if (data && data.length > 0) {
      console.log(`Shop "${name}" already exists with ID: ${data[0].id}`);
      shops.push(data[0]);
    } else {
      const { data: inserted, error: insertError } = await supabase
        .from('shops')
        .insert({ name, status: 'offline' })
        .select();
      
      if (insertError) {
        console.error(`Failed to insert shop "${name}":`, insertError.message);
      } else if (inserted && inserted[0]) {
        console.log(`Created shop "${name}" with ID: ${inserted[0].id}`);
        shops.push(inserted[0]);
      }
    }
  }

  if (shops.length < 2) {
    console.error('Could not create or find at least two shops. Please check your DB permissions.');
    process.exit(1);
  }

  // 3. Ensure global playback state exists
  console.log('\nChecking global playback state...');
  const { data: playbackRows, error: playbackError } = await supabase
    .from('playback_state')
    .select('*')
    .limit(1);

  if (playbackError) {
    console.error('Error checking playback state:', playbackError.message);
  } else if (!playbackRows || playbackRows.length === 0) {
    const { error: insertError } = await supabase
      .from('playback_state')
      .insert({ status: 'STOP' });
    if (insertError) {
      console.error('Failed to initialize playback state:', insertError.message);
    } else {
      console.log('Initialized global playback state row to "STOP".');
    }
  } else {
    console.log('Global playback state row already exists.');
  }

  // 4. Create/Get Auth Users
  console.log('\nSetting up users in Supabase Auth...');

  const usersToCreate = [
    {
      email: 'admin@store.com',
      password: 'AdminPassword123!',
      metadata: { role: 'admin' }
    },
    {
      email: 'shop1@store.com',
      password: 'Shop1Password123!',
      metadata: { role: 'shop', shop_id: shops[0].id }
    },
    {
      email: 'shop2@store.com',
      password: 'Shop2Password123!',
      metadata: { role: 'shop', shop_id: shops[1].id }
    }
  ];

  // List existing users to avoid recreating or to find their IDs
  const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    console.error('Error listing auth users:', listError.message);
    process.exit(1);
  }

  for (const userConfig of usersToCreate) {
    const existingUser = users.find(u => u.email === userConfig.email);

    if (existingUser) {
      console.log(`User ${userConfig.email} already exists.`);
      // Update password & metadata just to be sure they match our credentials
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        existingUser.id,
        {
          password: userConfig.password,
          user_metadata: userConfig.metadata,
          email_confirm: true
        }
      );
      if (updateError) {
        console.error(`Failed to update user ${userConfig.email}:`, updateError.message);
      } else {
        console.log(`Successfully updated and synchronized user: ${userConfig.email}`);
      }
    } else {
      const { error: createError } = await supabase.auth.admin.createUser({
        email: userConfig.email,
        password: userConfig.password,
        user_metadata: userConfig.metadata,
        email_confirm: true
      });

      if (createError) {
        console.error(`Failed to create user ${userConfig.email}:`, createError.message);
      } else {
        console.log(`Successfully created user: ${userConfig.email}`);
      }
    }
  }

  console.log('\n==================================================');
  console.log('🎉 Setup Completed Successfully!');
  console.log('==================================================');
  console.log('\nHere are your login credentials:');
  console.log('\n🔑 1. Admin Dashboard');
  console.log('   - Email:    admin@store.com');
  console.log('   - Password: AdminPassword123!');
  console.log('\n🔑 2. Shop 1 Player (Main Street)');
  console.log('   - Email:    shop1@store.com');
  console.log('   - Password: Shop1Password123!');
  console.log(`   - Shop ID:  ${shops[0].id}`);
  console.log('\n🔑 3. Shop 2 Player (Mall Branch)');
  console.log('   - Email:    shop2@store.com');
  console.log('   - Password: Shop2Password123!');
  console.log(`   - Shop ID:  ${shops[1].id}`);
  console.log('==================================================\n');
}

runSetup();
