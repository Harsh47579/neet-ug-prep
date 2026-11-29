import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, email } = body;

    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    let supabaseUpdated = false;

    if (supabaseUrl && serviceRoleKey) {
      try {
        const supabase = createClient(supabaseUrl, serviceRoleKey);
        
        // Attempt to update last_active_at on profiles table
        const { error } = await supabase
          .from('profiles')
          .update({
            last_active_at: nowIso,
          })
          .eq('id', userId);

        if (!error) {
          supabaseUpdated = true;
        }
      } catch (err) {
        // Table column might not exist yet, handled gracefully below
      }
    }

    // Persist to local activity file cache data/cohort_activity.json
    try {
      const dataDir = path.join(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
      const filePath = path.join(dataDir, 'cohort_activity.json');

      let records: any[] = [];
      if (fs.existsSync(filePath)) {
        try {
          records = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        } catch {
          records = [];
        }
      }

      const existingIndex = records.findIndex(r => r.id === userId || (email && r.email === email));
      if (existingIndex >= 0) {
        records[existingIndex].lastActiveAt = nowIso;
        records[existingIndex].activeMinutes = (records[existingIndex].activeMinutes || 0) + 2;
        records[existingIndex].lastSeenMinutesAgo = 0;
      } else {
        records.push({
          id: userId,
          email: email || '',
          lastActiveAt: nowIso,
          activeMinutes: 2,
          lastSeenMinutesAgo: 0,
        });
      }

      fs.writeFileSync(filePath, JSON.stringify(records, null, 2));
    } catch (e) {
      console.warn('Local activity write warning:', e);
    }

    return NextResponse.json({ success: true, last_active_at: nowIso, supabaseUpdated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || 'Heartbeat error' }, { status: 500 });
  }
}
