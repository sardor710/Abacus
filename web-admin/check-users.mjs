import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nirjqhzrqzxfjsbliyeb.supabase.co';
const supabaseKey = 'sb_publishable_FHA73PHIkFdKjHshCfnhmw_kwpr7cn6';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data, error } = await supabase.from('profiles').select('*');
  console.log(data, error);
}

check();
