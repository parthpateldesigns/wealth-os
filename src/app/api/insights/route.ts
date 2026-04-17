// ============================================================
// WealthOS — AI Insights API Route
// ============================================================
// Proxies portfolio data to OpenAI for analysis.
// Returns a mock response when API key is not configured.

import { NextRequest, NextResponse } from 'next/server';

// Mock response for when OpenAI is not configured
const MOCK_ANALYSIS = `**Risk Assessment: Moderate**

Your portfolio shows a well-balanced approach with a mix of mutual funds, direct stocks, and cash reserves.

**Asset Allocation Analysis**
• Mutual Funds: ~65% — Good allocation to managed funds
• Direct Equity: ~19% — Moderate stock exposure
• Cash: ~14% — Healthy emergency buffer

**Strengths**
🟢 Diversified across market caps (large, mid, small cap)
🟢 Good mix of index funds and actively managed funds
🟢 Adequate cash reserves for emergencies
🟢 Regular SIP discipline maintained

**Areas of Concern**
🟡 No international fund exposure — consider adding 10-15% in global equity for geographical diversification
🟡 Small-cap allocation is modest — may increase gradually if risk appetite permits
🟡 Stock portfolio concentrated in large-cap IT and banking — consider adding pharma or FMCG for sector diversity

**Suggestions**
• Consider adding a Nasdaq 100 or S&P 500 index fund for international exposure
• Review underperforming funds quarterly against benchmark
• Maintain SIP discipline — avoid pausing during market corrections
• Consider increasing SIP amounts by 10% annually (step-up SIP)
• Keep 6-12 months expenses in liquid funds instead of savings account for better returns

**Overall Score: 7.5/10** — Your portfolio is well-structured for long-term wealth creation. Focus on adding international exposure and maintaining consistency.`;

export async function POST(request: NextRequest) {
  try {
    const portfolioData = await request.json();

    // Check if OpenAI API key is configured
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      // Return mock analysis for demo mode
      return NextResponse.json({
        analysis: MOCK_ANALYSIS,
        source: 'mock',
      });
    }

    // Call OpenAI API
    const prompt = `You are an expert Indian financial advisor. Analyze this portfolio and provide actionable insights.

Portfolio Data:
${JSON.stringify(portfolioData, null, 2)}

Provide your analysis in this structure:
1. **Risk Assessment** (Conservative/Moderate/Aggressive)
2. **Asset Allocation Analysis** - breakdown with percentages
3. **Strengths** - what's good (use 🟢 bullets)
4. **Areas of Concern** - warnings (use 🟡 for moderate, 🔴 for critical)
5. **Suggestions** - actionable recommendations
6. **Overall Score** out of 10

Keep it concise, practical, and specific to the Indian market context.
Use simple English that a retail investor can understand.
Format with ** for headings and • for bullet points.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'You are a SEBI-registered investment advisor AI. Provide clear, actionable portfolio analysis for Indian retail investors.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('OpenAI API error:', error);
      // Fallback to mock
      return NextResponse.json({
        analysis: MOCK_ANALYSIS,
        source: 'mock',
        note: 'OpenAI API error — showing mock analysis',
      });
    }

    const data = await response.json();
    const analysis = data.choices?.[0]?.message?.content || MOCK_ANALYSIS;

    return NextResponse.json({
      analysis,
      source: 'openai',
    });
  } catch (error) {
    console.error('Insights API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    );
  }
}
