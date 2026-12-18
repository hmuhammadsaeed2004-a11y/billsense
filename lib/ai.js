import { GoogleGenAI } from '@google/genai';
import { BILL_ANALYSIS_SYSTEM_PROMPT, buildBillAnalysisUserPrompt } from './prompts';
import { aiAnalysisOutputSchema } from './validators';
import { calculateSlabMetrics } from './tariff';

export class AIServiceError extends Error {
  constructor(message, cause = null) {
    super(message);
    this.name = 'AIServiceError';
    this.cause = cause;
  }
}

const DEFAULT_AI_MODEL = 'gemini-3.5-flash-lite';

function getAIConfig() {
  const apiKey = process.env.AI_API_KEY;
  const model = (process.env.AI_MODEL || '').trim() || DEFAULT_AI_MODEL;

  if (!apiKey) {
    throw new AIServiceError(
      'AI_API_KEY is not configured on the server. Add your Google Gemini API key to .env.'
    );
  }

  return { apiKey, model };
}

/**
 * Extracts clean JSON string even if a model wraps it in markdown fences.
 */
function stripJsonFences(text) {
  if (!text || typeof text !== 'string') return '';
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

/**
 * Executes Step 4 (Gemini Vision + Reasoning) and Step 5 (Strict Zod Verification)
 * of the Level 3 AI pipeline.
 */
export async function analyzeBillWithAI({
  imageBuffer = null,
  mimeType = null,
  rawText = null,
  language = 'en',
  appliances = [],
  previousBills = [],
  userProvider = 'LESCO',
}) {
  const { apiKey, model } = getAIConfig();
  const ai = new GoogleGenAI({ apiKey });

  const userPrompt = buildBillAnalysisUserPrompt({
    language,
    appliances,
    previousBills,
    userProvider,
    rawText,
  });

  const parts = [{ text: userPrompt }];
  if (imageBuffer && mimeType) {
    parts.push({
      inlineData: {
        mimeType,
        data: imageBuffer.toString('base64'),
      },
    });
  }

  let rawResponseText = '';
  let activeModel = model;

  async function callGemini(targetModel) {
    return ai.models.generateContent({
      model: targetModel,
      contents: [
        {
          role: 'user',
          parts,
        },
      ],
      config: {
        systemInstruction: BILL_ANALYSIS_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });
  }

  try {
    let response;
    try {
      response = await callGemini(activeModel);
    } catch (firstError) {
      const isModelNotFound =
        firstError?.status === 404 ||
        String(firstError?.message || '').includes('NOT_FOUND') ||
        String(firstError?.message || '').includes('no longer available');

      if (isModelNotFound && activeModel !== DEFAULT_AI_MODEL) {
        activeModel = DEFAULT_AI_MODEL;
        response = await callGemini(activeModel);
      } else {
        throw firstError;
      }
    }

    rawResponseText =
      typeof response?.text === 'string'
        ? response.text
        : response?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  } catch (error) {
    const status = error?.status;
    if (status === 429) {
      throw new AIServiceError(
        'Gemini AI rate limit reached. Please wait a few seconds and try again.',
        error
      );
    }
    if (status === 401 || status === 403) {
      throw new AIServiceError(
        'Gemini API key is invalid or unauthorized. Please check AI_API_KEY.',
        error
      );
    }
    throw new AIServiceError(
      'Unable to reach the Gemini AI service right now. Please try again in a moment.',
      error
    );
  }

  if (!rawResponseText) {
    throw new AIServiceError('The AI service returned an empty response.');
  }

  let parsedJson;
  try {
    parsedJson = JSON.parse(stripJsonFences(rawResponseText));
  } catch (error) {
    throw new AIServiceError('The AI service returned malformed JSON. Please retry.', error);
  }

  // Step 5: Verify strict Zod schema
  const validated = aiAnalysisOutputSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AIServiceError(
      'AI response failed structured data validation. Please retry with a clearer bill image or text.',
      validated.error.flatten()
    );
  }

  const data = validated.data;

  // Deterministically normalize tariff slab status & remaining units to guarantee rule accuracy
  const deterministic = calculateSlabMetrics(data.unitsConsumed);

  // Recompute history comparison delta accurately if previous bill exists
  let historyComparison = { ...data.historyComparison };
  if (previousBills.length > 0) {
    const lastBill = previousBills[0];
    const delta = Math.round(data.unitsConsumed - lastBill.unitsConsumed);
    const pct =
      lastBill.unitsConsumed > 0
        ? Number(((delta / lastBill.unitsConsumed) * 100).toFixed(1))
        : 0;
    historyComparison = {
      comparedToMonth: lastBill.billingMonth,
      unitsDelta: delta,
      percentChange: pct,
      insight: data.historyComparison.insight,
    };
  }

  return {
    analysis: {
      ...data,
      unitsConsumed: deterministic.units,
      totalAmount: Math.round(data.totalAmount),
      peakUnits: Math.round(data.peakUnits || 0),
      offPeakUnits: Math.round(data.offPeakUnits || 0),
      slabStatus: deterministic.slabStatus,
      unitsRemainingBefore200: deterministic.unitsRemaining,
      historyComparison,
    },
    aiModel: activeModel,
  };
}
