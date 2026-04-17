// ============================================================
// WealthOS — Smart Portfolio Parsing API Route
// ============================================================
// Handles both screenshot parsing (GPT-4o vision) and
// natural language entry parsing.

import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an expert financial data extraction assistant for an Indian portfolio tracker app called WealthOS.

Your job is to extract investment holdings and transactions from screenshots or natural language text.

Return a JSON array of assets. Each asset must have these fields:
{
  "type": "mutual_fund" | "stock" | "us_stock" | "epf" | "ppf" | "crypto" | "cash",
  "name": "Full name of the asset",
  "ticker": "BSE/NSE ticker if applicable (e.g. RELIANCE, INFY, GOLDBEES)",
  "stockCategory": "regular" | "gold_etf" | "silver_etf" | "sgb" | "reit" (only for type=stock),
  "platform": "zerodha" | "angelone" | "indmoney" | "coinswitch" | "manual",
  "category": "large_cap" | "mid_cap" | "small_cap" | "flexi_cap" | "international" | "debt" | "hybrid" | "index" | "elss" | "other" (only for type=mutual_fund),
  "series": "SGB series name if applicable",
  "quantity": number or null,
  "avgPrice": number or null,
  "investedAmount": number,
  "currentValue": number
}

Rules:
- GOLDBEES → type: "stock", stockCategory: "gold_etf"
- SILVERBEES → type: "stock", stockCategory: "silver_etf"
- Embassy REIT / Brookfield REIT → type: "stock", stockCategory: "reit"
- Sovereign Gold Bond → type: "stock", stockCategory: "sgb"
- Regular Indian stocks → type: "stock", stockCategory: "regular"
- US stocks → type: "us_stock"
- Bitcoin/BTC → type: "crypto"
- All amounts should be in INR.
- If investedAmount = quantity × avgPrice, compute it.
- If you can identify the platform from the UI/screenshot (e.g. Zerodha Kite, AngelOne), set it.
- For mutual funds, infer the category from the fund name (e.g. "Flexi Cap" → flexi_cap, "Mid Cap" → mid_cap, "Nifty 50 Index" → index, "ELSS" → elss, "Nasdaq"/"S&P 500" → international)
- Return ONLY the JSON array. No explanations, no markdown.
- If a screenshot shows a "P&L" or "Gain" column, compute investedAmount from currentValue minus gain.
- If you can't extract data, return an empty array [].`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mode, text, imageBase64 } = body as {
      mode: 'screenshot' | 'text';
      text?: string;
      imageBase64?: string;
    };

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured. Add OPENAI_API_KEY to .env.local' },
        { status: 400 }
      );
    }

    let messages;

    if (mode === 'screenshot' && imageBase64) {
      messages = [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Extract all investment holdings from this broker/platform screenshot. Return a JSON array.',
            },
            {
              type: 'image_url',
              image_url: { url: `data:image/jpeg;base64,${imageBase64}` },
            },
          ],
        },
      ];
    } else if (mode === 'text' && text) {
      messages = [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Parse this investment entry and return a JSON array:\n\n"${text}"`,
        },
      ];
    } else {
      return NextResponse.json(
        { error: 'Invalid request. Provide mode + text or imageBase64.' },
        { status: 400 }
      );
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages,
        temperature: 0.1,
        max_tokens: 4000,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API error:', errorData);
      return NextResponse.json(
        { error: `OpenAI API error: ${errorData.error?.message || 'Unknown error'}` },
        { status: 500 }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '[]';

    // Parse the JSON response
    let parsed;
    try {
      parsed = JSON.parse(content);
      // Handle both { assets: [...] } or direct array formats
      if (parsed.assets && Array.isArray(parsed.assets)) {
        parsed = parsed.assets;
      } else if (!Array.isArray(parsed)) {
        // Try to find an array-like property
        const arrayProp = Object.values(parsed).find(v => Array.isArray(v));
        if (arrayProp) {
          parsed = arrayProp;
        } else {
          parsed = [parsed]; // Single asset wrapped in array
        }
      }
    } catch {
      console.error('Failed to parse OpenAI response:', content);
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ assets: parsed });
  } catch (error) {
    console.error('Parse portfolio error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
