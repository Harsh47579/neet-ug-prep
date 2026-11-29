import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const subject = searchParams.get('subject');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && serviceRoleKey) {
    try {
      const supabase = createClient(supabaseUrl, serviceRoleKey);
      let query = supabase.from('cheatsheets').select('*').order('created_at', { ascending: true });

      if (subject && subject !== 'All') {
        query = query.eq('subject', subject);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return NextResponse.json({ success: true, cheatsheets: data });
      }
    } catch (e) {
      console.warn('Supabase cheatsheet fetch failed in API route:', e);
    }
  }

  // Fallback to local JSON file
  try {
    const jsonPath = path.join(process.cwd(), 'data', 'cheatsheets.json');
    if (fs.existsSync(jsonPath)) {
      const local = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      const filtered = (subject && subject !== 'All')
        ? local.filter((c: any) => c.subject === subject)
        : local;
      return NextResponse.json({ success: true, cheatsheets: filtered });
    }
  } catch (e) {
    console.error('Local cheatsheet read error:', e);
  }

  return NextResponse.json({ success: false, cheatsheets: [] });
}
