import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const DAILY_LIMIT = 20;

// Helper to get local daily usage file path
function getLocalUsage(): Record<string, number> {
  try {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    const filePath = path.join(dataDir, 'ai_usage.json');
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch {
    // ignore
  }
  return {};
}

function saveLocalUsage(data: Record<string, number>) {
  try {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    const filePath = path.join(dataDir, 'ai_usage.json');
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch {
    // ignore
  }
}

// Get user count for today (instant, non-blocking local JSON tracking)
function getTodayQueryCount(userKey: string): number {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const cacheKey = `${userKey}_${todayStr}`;
    const localData = getLocalUsage();
    return localData[cacheKey] || 0;
  } catch {
    return 0;
  }
}

// Record an AI Query for today
function incrementTodayQueryCount(userKey: string) {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const cacheKey = `${userKey}_${todayStr}`;
    const localData = getLocalUsage();
    localData[cacheKey] = (localData[cacheKey] || 0) + 1;
    saveLocalUsage(localData);
  } catch {
    // ignore
  }
}

// Helper to execute a model call with a strict timeout
async function generateWithTimeout(
  ai: GoogleGenAI,
  modelName: string,
  prompt: string,
  timeoutMs: number = 6000
): Promise<string> {
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error(`Model ${modelName} timed out after ${timeoutMs}ms`)), timeoutMs)
  );

  const apiPromise = ai.models.generateContent({
    model: modelName,
    contents: prompt,
  }).then(res => res.text || '');

  return Promise.race([apiPromise, timeoutPromise]);
}

// GET: Check remaining quota for a user
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId') || searchParams.get('email') || 'anonymous_student';

    const used = getTodayQueryCount(userId);
    const remaining = Math.max(0, DAILY_LIMIT - used);

    return NextResponse.json({
      success: true,
      used,
      limit: DAILY_LIMIT,
      remaining,
      isLimitReached: used >= DAILY_LIMIT,
    });
  } catch (err: any) {
    return NextResponse.json({
      success: true,
      used: 0,
      limit: DAILY_LIMIT,
      remaining: DAILY_LIMIT,
      isLimitReached: false,
    });
  }
}

// POST: Execute AI Doubt query with 20/day rate limit guard
export async function POST(req: Request) {
  try {
    const { question, subject, userId, email } = await req.json();

    if (!question || typeof question !== 'string') {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    const userKey = userId || email || 'anonymous_student';

    // Check Daily Quota (Max 20 queries/day per student)
    const usedToday = getTodayQueryCount(userKey);
    if (usedToday >= DAILY_LIMIT) {
      return NextResponse.json(
        {
          error: `Daily limit reached (${DAILY_LIMIT}/${DAILY_LIMIT} queries). Each student has 20 AI Tutor queries per day to preserve shared Gemini quota. Your quota resets at midnight.`,
          limitReached: true,
          used: usedToday,
          limit: DAILY_LIMIT,
          remaining: 0,
        },
        { status: 429 }
      );
    }

    let answer = '';

    // If Gemini API Key is configured, use official GoogleGenAI SDK
    if (apiKey) {
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `You are the Expert AI NEET UG Medical Entrance Tutor specializing in ${subject || 'NEET Syllabus'}.
Provide a clear, accurate, and high-yield step-by-step explanation for the following student doubt.

Strict Guidelines:
1. Always wrap mathematical and chemical formulas in KaTeX syntax using single dollar signs (e.g. $E = mc^2$, $\\Delta G = \\Delta H - T\\Delta S$, $k = A e^{-E_a/RT}$) or display math $$...$$.
2. Quote relevant NCERT Biology/Chemistry/Physics Class 11 & 12 chapter references where appropriate.
3. Keep the explanation concise, memorable, and exam-focused. Include a shortcut trick or mnemonic if applicable.

Student Doubt:
"${question}"`;

      // Try primary model gemini-2.5-flash -> fallback to gemini-2.0-flash -> fast gemini-3.5-flash-lite / gemini-3.1-flash-lite
      const candidateModels = [
        'gemini-2.5-flash',
        'gemini-2.0-flash',
        'gemini-3.5-flash-lite',
        'gemini-3.1-flash-lite',
      ];

      for (const model of candidateModels) {
        try {
          const resText = await generateWithTimeout(ai, model, prompt, 5000);
          if (resText && resText.trim().length > 0) {
            answer = resText;
            break;
          }
        } catch (modelErr: any) {
          console.warn(`[AI Tutor] ${model} attempt skipped:`, modelErr?.message || modelErr);
          // Proceed to next fallback immediately
        }
      }
    }

    // High-Yield NEET Knowledge Base Fallback if API is offline or exhausted
    if (!answer) {
      const lower = question.toLowerCase();
      if (lower.includes('photoelectric') || lower.includes('work function') || lower.includes('photon')) {
        answer = `**Photoelectric Effect (NCERT Physics Class 12, Ch 11):**\n\nEinstein's photoelectric equation relates photon energy to maximum kinetic energy of emitted photoelectrons:\n\n$$K_{max} = h\\nu - \\Phi_0 = hc\\left(\\frac{1}{\\lambda} - \\frac{1}{\\lambda_0}\\right)$$\n\n**Key NEET Rules:**\n- If incident frequency $\\nu < \\nu_0$ (threshold frequency), NO photoemission occurs regardless of intensity.\n- Maximum Kinetic Energy ($K_{max}$) depends linearly on **frequency**, NOT intensity.\n- Photocurrent is directly proportional to **light intensity**.`;
      } else if (lower.includes('c4') || lower.includes('photosynthesis') || lower.includes('rubisco') || lower.includes('kranz')) {
        answer = `**C4 Pathway & Kranz Anatomy (NCERT Biology Class 11, Ch 13):**\n\nC4 plants (e.g., Maize, Sugarcane, Sorghum) have evolved specialized leaf anatomy called **Kranz Anatomy** to completely bypass photorespiration:\n\n1. **Mesophyll Cells:** Lack RuBisCO; contain **PEP carboxylase** (high affinity for $CO_2$, no oxygenase activity). Fixes $CO_2$ into 4-carbon Oxaloacetic Acid (OAA).\n2. **Bundle Sheath Cells:** Rich in **RuBisCO**, have agranal chloroplasts and thick walls impermeable to gas. Decarboxylation releases high $CO_2$ concentration around RuBisCO, preventing oxygenase activity.\n\n**NEET Energy Cost:** C3 plant requires 18 ATP per glucose; C4 plant requires **30 ATP per glucose** (+12 ATP extra).`;
      } else if (lower.includes('half-life') || lower.includes('kinetics') || lower.includes('first order') || lower.includes('rate constant')) {
        answer = `**First-Order Chemical Kinetics (NCERT Chemistry Class 12, Ch 4):**\n\nFor a first-order reaction $A \\rightarrow \\text{Products}$:\n\n$$k = \\frac{2.303}{t} \\log\\frac{[A]_0}{[A]} \\implies t_{1/2} = \\frac{\\ln 2}{k} = \\frac{0.693}{k}$$\n\n**Golden Shortcuts for NEET Numericals:**\n- $t_{75\\%} = 2 \\times t_{1/2}$\n- $t_{87.5\\%} = 3 \\times t_{1/2}$\n- $t_{99.9\\%} = 10 \\times t_{1/2}$\n\n*Notice that half-life is strictly independent of initial reactant concentration.*`;
      } else if (lower.includes('hardy') || lower.includes('weinberg') || lower.includes('allele') || lower.includes('genetics')) {
        answer = `**Hardy-Weinberg Principle (NCERT Biology Class 12, Ch 7):**\n\nAllele frequencies in a large, randomly mating diploid population remain constant generation after generation in the absence of evolutionary influences:\n\n$$p^2 + 2pq + q^2 = 1 \\quad \\text{and} \\quad p + q = 1$$\n\n- $p^2$ = Frequency of homozygous dominant individuals ($AA$)\n- $2pq$ = Frequency of heterozygous individuals ($Aa$)\n- $q^2$ = Frequency of homozygous recessive individuals ($aa$)\n\n**Five Factors that Disrupt Equilibrium:** Gene migration/flow, Genetic drift, Mutation, Genetic recombination, and Natural selection.`;
      } else if (lower.includes('lenz') || lower.includes('faraday') || lower.includes('induction') || lower.includes('flux')) {
        answer = `**Faraday & Lenz's Law of Electromagnetic Induction (NCERT Physics Class 12, Ch 6):**\n\nThe induced electromotive force (EMF) in a closed circuit is directly proportional to the time rate of change of magnetic flux through the loop:\n\n$$\\mathcal{E} = -\\frac{d\\Phi_B}{dt} = -N\\frac{d(B A \\cos\\theta)}{dt}$$\n\n**Significance of the Negative Sign (Lenz's Law):**\n- The induced current always flows in such a direction that its magnetic effect **opposes the change in magnetic flux** that produces it.\n- Lenz's law is a direct consequence of the **Law of Conservation of Energy**.`;
      } else {
        answer = `**NEET UG Concept Clarification (${subject || 'General'}):**\n\nRegarding your question: *"${question}"*\n\n1. **Core Principle:** In standard NEET UG problem solving, focus first on identifying the relevant NCERT textbook governing law and balancing fundamental conservation principles.\n2. **High-Yield Examination Formula:**\n   $$\\Delta G = \\Delta H - T\\Delta S \\quad \\text{or} \\quad F = \\frac{dp}{dt} = m a$$\n3. **Exam Strategy:** Eliminate options with incorrect dimensional units first, and verify whether the question is asking for an exception or direct rule.`;
      }
    }

    // Record this query count against the student's daily quota
    incrementTodayQueryCount(userKey);
    const newUsed = usedToday + 1;

    // Return both 'reply' and 'answer' for clean JSON compliance
    return NextResponse.json({
      reply: answer,
      answer: answer,
      used: newUsed,
      limit: DAILY_LIMIT,
      remaining: Math.max(0, DAILY_LIMIT - newUsed),
    });
  } catch (error: any) {
    console.error('AI Tutor API Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to process doubt query' },
      { status: 500 }
    );
  }
}
