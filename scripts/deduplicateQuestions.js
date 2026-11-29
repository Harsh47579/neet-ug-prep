const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing Supabase URL or Service Role Key in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

// Clean prefix like "[Rotational Motion • Q102] "
function cleanQuestionText(text) {
  if (!text) return '';
  return text.replace(/^\[.*?\]\s*/, '').trim();
}

// Normalized for duplicate comparison
function normalizeText(text) {
  return cleanQuestionText(text)
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9]/g, ''); // alphanumeric only for foolproof matching
}

async function runDeduplication() {
  console.log('--- Step 1: Fetching all questions from Supabase ---');
  let allQuestions = [];
  let page = 0;
  const pageSize = 1000;

  while (true) {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .range(page * pageSize, (page + 1) * pageSize - 1);

    if (error) {
      console.error('Error fetching questions:', error);
      break;
    }
    if (!data || data.length === 0) break;
    allQuestions = allQuestions.concat(data);
    page++;
  }

  console.log(`Total questions fetched from database: ${allQuestions.length}`);

  // Group by normalized text
  const groups = new Map();
  for (const q of allQuestions) {
    const norm = normalizeText(q.question_text);
    if (!groups.has(norm)) {
      groups.set(norm, []);
    }
    groups.get(norm).push(q);
  }

  console.log(`Unique questions found: ${groups.size}`);

  const toDeleteIds = [];
  const toUpdateCleanText = [];

  for (const [norm, items] of groups.entries()) {
    // Prefer story_based or non-formula_practice if there's a difference, or earliest ID
    const kept = items.reduce((prev, curr) => {
      if (curr.mode_type === 'story_based' && prev.mode_type !== 'story_based') return curr;
      if (curr.is_pyq && !prev.is_pyq) return curr;
      return prev;
    }, items[0]);

    // Check if kept question needs prefix stripped
    const cleanedText = cleanQuestionText(kept.question_text);
    if (cleanedText !== kept.question_text) {
      toUpdateCleanText.push({ id: kept.id, question_text: cleanedText });
    }

    // Mark the rest for deletion
    for (const item of items) {
      if (item.id !== kept.id) {
        toDeleteIds.push(item.id);
      }
    }
  }

  console.log(`Duplicates to delete: ${toDeleteIds.length}`);
  console.log(`Kept questions needing text prefix cleanup: ${toUpdateCleanText.length}`);

  // 1. Delete duplicates in batches
  if (toDeleteIds.length > 0) {
    console.log('\n--- Step 2: Deleting duplicates from Supabase ---');
    const batchSize = 100;
    for (let i = 0; i < toDeleteIds.length; i += batchSize) {
      const batch = toDeleteIds.slice(i, i + batchSize);
      const { error } = await supabase.from('questions').delete().in('id', batch);
      if (error) {
        console.error(`Error deleting batch ${i / batchSize}:`, error);
      } else {
        process.stdout.write(`Deleted ${Math.min(i + batchSize, toDeleteIds.length)} / ${toDeleteIds.length} duplicates...\r`);
      }
    }
    console.log('\nAll duplicate rows deleted successfully.');
  }

  // 2. Clean question text prefixes in Supabase for kept questions
  if (toUpdateCleanText.length > 0) {
    console.log('\n--- Step 3: Cleaning prefixes in Supabase for remaining questions ---');
    for (let i = 0; i < toUpdateCleanText.length; i++) {
      const item = toUpdateCleanText[i];
      const { error } = await supabase
        .from('questions')
        .update({ question_text: item.question_text })
        .eq('id', item.id);
      if (error) {
        console.error(`Error updating question ${item.id}:`, error);
      }
      if (i % 20 === 0 || i === toUpdateCleanText.length - 1) {
        process.stdout.write(`Cleaned prefixes on ${i + 1} / ${toUpdateCleanText.length} questions...\r`);
      }
    }
    console.log('\nPrefix cleanup complete.');
  }

  // 3. Verify final state in Supabase
  const { count: finalCount, error: countErr } = await supabase
    .from('questions')
    .select('*', { count: 'exact', head: true });
  console.log(`\nFinal unique questions count in Supabase: ${finalCount}`);

  // Breakdown by subject and chapter
  const { data: finalQuestions } = await supabase.from('questions').select('id, subject, chapter, mode_type, question_text');
  const subjectCounts = {};
  const chapterCounts = {};

  if (finalQuestions) {
    for (const q of finalQuestions) {
      subjectCounts[q.subject] = (subjectCounts[q.subject] || 0) + 1;
      const chKey = `${q.subject} - ${q.chapter}`;
      chapterCounts[chKey] = (chapterCounts[chKey] || 0) + 1;
    }
  }

  console.log('\nSubject Breakdown:');
  console.table(subjectCounts);

  // Write a summary file of chapter counts for the seeder
  const report = {
    total: finalCount,
    subjectCounts,
    chapterCounts,
    timestamp: new Date().toISOString()
  };
  fs.writeFileSync(path.join(process.cwd(), 'data', 'dedup_report.json'), JSON.stringify(report, null, 2));
  console.log('Deduplication report saved to data/dedup_report.json');
}

runDeduplication().catch(console.error);
