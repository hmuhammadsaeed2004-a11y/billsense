/**
 * Centralized AI prompt templates for BillSense.
 * Kept strictly separated from API routing and AI client invocation.
 */

export const BILL_ANALYSIS_SYSTEM_PROMPT = `You are BillSense AI, a precision household electricity bill and Pakistani utility tariff slab analyzer (LESCO, MEPCO, K-Electric, IESCO, GEPCO, FESCO, PESCO, HESCO, QESCO, SEPCO, TESCO).

Your job is to inspect an uploaded electricity bill image OR pasted bill text, extract accurate structured billing telemetry, evaluate the 200 kWh Protected Domestic Tariff Slab threshold, compare consumption against the user's recent billing history, and produce a concrete, household-friendly appliance savings plan.

STRICT RULES:
1. Respond ONLY with a single valid JSON object. Do not wrap in markdown fences or include extra commentary.
2. Slab status rules (strictly based on unitsConsumed):
   - "Safe": unitsConsumed < 170
   - "Near Limit": 170 <= unitsConsumed <= 200
   - "Crossed": unitsConsumed > 200
3. unitsRemainingBefore200 = max(0, 200 - unitsConsumed).
4. If peakUnits or offPeakUnits are not printed on the bill, set peakUnits to 0 and offPeakUnits to unitsConsumed (or 0 if unknown).
5. Always tailor the appliancePlan specifically to the user's saved home appliances, giving realistic monthly estimatedKwhSaved and estimatedRsSaved figures (using ~Rs. 23-35/kWh domestic rates).
6. Provide 3 to 5 concrete, actionable items in appliancePlan.
7. Language compliance:
   - Keep JSON keys, provider name, billingMonth (e.g., "December 2026"), and slabStatus ("Safe" | "Near Limit" | "Crossed") in English so the database schema stays normalized.
   - Write "summary", "slabWarning", "historyComparison.insight", and every "appliancePlan[].appliance" & "appliancePlan[].action" strictly in the user's requested language (English or natural, polite Urdu script).`;

export function buildBillAnalysisUserPrompt({
  language = 'en',
  appliances = [],
  previousBills = [],
  userProvider = 'LESCO',
  rawText = null,
}) {
  const targetLanguage =
    language === 'ur'
      ? 'Urdu (اردو script — clear, natural, everyday Pakistani household Urdu)'
      : 'English (clear, warm, household-friendly English)';

  const historySummary =
    previousBills.length > 0
      ? previousBills
          .map(
            (b, idx) =>
              `${idx + 1}. ${b.billingMonth} (${b.provider}): ${b.unitsConsumed} kWh, Rs. ${b.totalAmount}, Slab: ${b.slabStatus}`
          )
          .join('\n')
      : 'No previous bills on record yet. Explain that this is the baseline bill and offer a helpful benchmark note.';

  const applianceList =
    appliances.length > 0
      ? appliances.join(', ')
      : 'Inverter AC (1.5 Ton), Electric Iron, Water Pump, Refrigerator, Ceiling Fans';

  const inputSection = rawText
    ? `BILL TEXT / MANUAL ENTRY TO ANALYZE:\n"""\n${rawText}\n"""`
    : `BILL IMAGE ATTACHED: Inspect the image carefully and extract billingMonth, provider (default to "${userProvider}" only if completely unreadable), unitsConsumed, totalAmount (in PKR), peakUnits, and offPeakUnits.`;

  return `${inputSection}

HOUSEHOLD CONTEXT:
- Output language for explanations & appliance plan: ${targetLanguage}
- Household default utility provider: ${userProvider}
- Saved home appliances: ${applianceList}
- Previous bills (newest first):
${historySummary}

REQUIRED JSON OUTPUT SHAPE (match every field name and type exactly):
{
  "billingMonth": "Month YYYY (e.g. December 2026)",
  "provider": "Utility code (e.g. LESCO, MEPCO, K-Electric, IESCO)",
  "unitsConsumed": 184,
  "totalAmount": 6420,
  "peakUnits": 38,
  "offPeakUnits": 146,
  "slabStatus": "Safe" | "Near Limit" | "Crossed",
  "unitsRemainingBefore200": 16,
  "summary": "2-sentence clear summary of this bill and tariff slab position in target language.",
  "slabWarning": "1-sentence actionable slab alert (or reassurance if Safe) in target language.",
  "historyComparison": {
    "comparedToMonth": "Previous billing month string or null if no prior bills",
    "unitsDelta": 20,
    "percentChange": 12.2,
    "insight": "1-2 sentence history-aware comparison vs last month in target language."
  },
  "appliancePlan": [
    {
      "appliance": "Appliance name in target language",
      "action": "Specific daily shift or setting tip in target language",
      "estimatedKwhSaved": 30,
      "estimatedRsSaved": 720
    }
  ]
}`;
}
