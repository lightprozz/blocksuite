import { Router } from 'express';
import { GoogleGenAI, Type } from '@google/genai';

export const geminiRouter = Router();

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY is not configured.');
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

geminiRouter.post('/generate', async (req, res) => {
  const { prompt, currentNodes } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required.' });
  }

  try {
    const ai = getAiClient();

    const nodeContext = currentNodes
      ? currentNodes.map((n: { id: string; label: string; type: string; department?: string }) =>
          `- ID: "${n.id}", Name: "${n.label}", Type: "${n.type}", Dept: "${n.department || 'N/A'}"`
        ).join('\n')
      : 'No existing nodes.';

    const systemInstruction = `You are an expert in university strategic management and SaaS planning systems.
Analyze the current hierarchical diagram and user request to generate new nodes.
New nodes MUST connect to at least one existing node.

Current diagram nodes:
${nodeContext}

Respond with a JSON array of suggested new nodes following the schema.
Each node must have: label (Vietnamese, concise), type, description (1-2 sentences), connectToId (valid ID from above).
Use professional Vietnamese education terminology.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: `Request: "${prompt}"`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING, description: 'Display label' },
              type: { type: Type.STRING, description: 'Node type' },
              description: { type: Type.STRING, description: 'Node description' },
              connectToId: { type: Type.STRING, description: 'Parent node ID' },
            },
            required: ['label', 'type', 'description', 'connectToId'],
          },
        },
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) throw new Error('No response from AI.');

    const suggestions = JSON.parse(text);
    res.json({ success: true, suggestions });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Gemini error:', message);
    res.status(500).json({ success: false, error: message });
  }
});
