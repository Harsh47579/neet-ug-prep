import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

export async function POST(req: Request) {
  try {
    const { question, subject } = await req.json();

    if (!question || typeof question !== 'string') {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    // If Gemini API Key is configured, use live Gemini API
    if (GEMINI_API_KEY) {
      const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1000,
        },
      });

      const prompt = `You are the Expert AI NEET UG Medical Entrance Tutor specializing in ${subject || 'NEET Syllabus'}.
Provide a clear, accurate, and high-yield step-by-step explanation for the following student doubt.

Strict Guidelines:
1. Always wrap mathematical and chemical formulas in KaTeX syntax using single dollar signs (e.g. $E = mc^2$, $\\Delta G = \\Delta H - T\\Delta S$, $k = A e^{-E_a/RT}$).
2. Quote relevant NCERT Biology/Chemistry/Physics Class 11 & 12 chapter references where appropriate.
3. Keep the explanation concise, memorable, and exam-focused. Include a shortcut trick or mnemonic if applicable.

Student Doubt:
"${question}"`;

      const result = await model.generateContent(prompt);
      const answer = result.response.text();
      return NextResponse.json({ answer });
    }

    // Built-in High-Yield NEET Knowledge Base Fallback (if no API key provided)
    const lower = question.toLowerCase();
    let answer = '';

    if (lower.includes('photoelectric') || lower.includes('work function') || lower.includes('photon')) {
      answer = `**Photoelectric Effect (NCERT Physics Class 12, Ch 11):**\n\nEinstein's photoelectric equation relates photon energy to maximum kinetic energy of emitted photoelectrons:\n\n$$K_{max} = h\\nu - \\Phi_0 = hc\\left(\\frac{1}{\\lambda} - \\frac{1}{\\lambda_0}\\right)$$\n\n**Key NEET Rules:**\n- If incident frequency $\\nu < \\nu_0$ (threshold frequency), NO photoemission occurs regardless of intensity.\n- Maximum Kinetic Energy ($K_{max}$) depends linearly on **frequency**, NOT intensity.\n- Photocurrent is directly proportional to **light intensity**.`;
    } else if (lower.includes('c4') || lower.includes('photosynthesis') || lower.includes('rubisco') || lower.includes('kranz')) {
      answer = `**C4 Pathway & Kranz Anatomy (NCERT Biology Class 11, Ch 13):**\n\nC4 plants (e.g., Maize, Sugarcane, Sorghum) have evolved specialized leaf anatomy called **Kranz Anatomy** to completely bypass photorespiration:\n\n1. **Mesophyll Cells:** Lack RuBisCO; contain **PEP carboxylase** (high affinity for $CO_2$, no oxygenase activity). Fixes $CO_2$ into 4-carbon Oxaloacetic Acid (OAA).\n2. **Bundle Sheath Cells:** Rich in **RuBisCO**, have agranal chloroplasts and thick walls impermeable to gas. Decarboxylation releases high $CO_2$ concentration around RuBisCO, preventing oxygenase activity.\n\n**NEET Energy Cost:** C3 plant requires 18 ATP per glucose; C4 plant requires **30 ATP per glucose** (+12 ATP extra).`;
    } else if (lower.includes('half-life') || lower.includes('kinetics') || lower.includes('first order') || lower.includes('rate constant')) {
      answer = `**First-Order Chemical Kinetics (NCERT Chemistry Class 12, Ch 4):**\n\nFor a first-order reaction $A \\rightarrow \\text{Products}$:\n\n$$k = \\frac{2.303}{t} \\log\\frac{[A]_0}{[A]} \\implies t_{1/2} = \\frac{\\ln 2}{k} = \\frac{0.693}{k}$$\n\n**Golden Shortcuts for NEET Numericals:**\n- $t_{75\\%} = 2 \\times t_{1/2}$\n- $t_{87.5\\%} = 3 \\times t_{1/2}$\n- $t_{99.9\\%} = 10 \\times t_{1/2}$\n\n*Notice that half-life is strictly independent of initial reactant concentration.*`;
    } else if (lower.includes('hardy') || lower.includes('weinberg') || lower.includes('allele') || lower.includes('genetics')) {
      answer = `**Hardy-Weinberg Principle (NCERT Biology Class 12, Ch 7):**\n\nAllele frequencies in a large, randomly mating diploid population remain constant generation after generation in the absence of evolutionary influences:\n\n$$p^2 + 2pq + q^2 = 1 \\quad \\text{and} \\quad p + q = 1$$\n\n- $p^2$ = Frequency of homozygous dominant individuals ($AA$)\n- $2pq$ = Frequency of heterozygous individuals ($Aa$)\n- $q^2$ = Frequency of homozygous recessive individuals ($aa$)\n\n**Five Factors that Disrupt Equilibrium:** Gene migration/flow, Genetic drift, Mutation, Genetic recombination, and Natural selection.`;
    } else {
      answer = `**NEET UG Concept Clarification (${subject || 'General'}):**\n\nRegarding your question: *"${question}"*\n\n1. **Core Principle:** In standard NEET UG problem solving, focus first on identifying the relevant NCERT textbook governing law and balancing fundamental conservation principles.\n2. **High-Yield Examination Formula:**\n   $$\\Delta G = \\Delta H - T\\Delta S \\quad \\text{or} \\quad F = \\frac{dp}{dt} = m a$$\n3. **Exam Strategy:** Eliminate options with incorrect dimensional units first, and verify whether the question is asking for an exception or direct rule.`;
    }

    return NextResponse.json({ answer });
  } catch (error: any) {
    console.error('AI Tutor API Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to process doubt query' },
      { status: 500 }
    );
  }
}
