// ============================================================
// WealthOS — Portfolio Intelligence Rules Engine
// ============================================================
// Analyzes the portfolio and generates actionable insights.
// Supports all 7 asset types with specific rules for gold,
// crypto, broker diversification, etc.

import { Asset, Insight, SIPRecord, FundCategory, CATEGORY_LABELS } from './types';

let insightCounter = 0;
function nextId(): string {
  return `insight-${++insightCounter}`;
}

/**
 * Run all rules against the portfolio and return insights
 */
export function analyzePortfolio(
  assets: Asset[],
  sips: SIPRecord[]
): Insight[] {
  // Reset counter each analysis run
  insightCounter = 0;

  const insights: Insight[] = [];
  const totalValue = assets.reduce((sum, a) => sum + a.currentValue, 0);

  if (totalValue === 0) return [];

  // Rule 1: Check midcap allocation > 30%
  insights.push(...checkMidcapAllocation(assets, totalValue));

  // Rule 2: Category duplication (>3 funds in same category)
  insights.push(...checkCategoryDuplication(assets));

  // Rule 3: Fund underperformance vs category average
  insights.push(...checkUnderperformance(assets));

  // Rule 4: Concentration risk (single asset > 40%)
  insights.push(...checkConcentrationRisk(assets, totalValue));

  // Rule 5: No international exposure
  insights.push(...checkInternationalExposure(assets));

  // Rule 6: SIP-specific insights
  insights.push(...checkSIPInsights(sips));

  // Rule 7: Gold overweight (>20%)
  insights.push(...checkGoldAllocation(assets, totalValue));

  // Rule 8: Crypto exposure (>10%)
  insights.push(...checkCryptoExposure(assets, totalValue));

  // Rule 9: EPF/PPF update reminder
  insights.push(...checkPFUpdateReminder(assets));

  // Rule 10: Broker concentration
  insights.push(...checkBrokerConcentration(assets));

  // Rule 11: US stock currency risk
  insights.push(...checkUSStockExposure(assets, totalValue));

  return insights;
}

/**
 * Rule 1: Warn if mid-cap allocation exceeds 30%
 */
function checkMidcapAllocation(assets: Asset[], totalValue: number): Insight[] {
  const midcapValue = assets
    .filter((a) => a.category === 'mid_cap')
    .reduce((sum, a) => sum + a.currentValue, 0);

  const midcapPercent = (midcapValue / totalValue) * 100;

  if (midcapPercent > 30) {
    return [
      {
        id: nextId(),
        title: 'High Mid-Cap Allocation',
        description: `Your mid-cap allocation is ${midcapPercent.toFixed(1)}% — above the recommended 30% threshold. Mid-caps are volatile; consider rebalancing towards large-cap or flexi-cap funds.`,
        severity: 'warning',
        category: 'Allocation',
      },
    ];
  }
  return [];
}

/**
 * Rule 2: Flag duplication when >3 funds in the same category
 */
function checkCategoryDuplication(assets: Asset[]): Insight[] {
  const insights: Insight[] = [];
  const categoryCount: Partial<Record<FundCategory, number>> = {};

  for (const asset of assets) {
    if (asset.category && asset.type === 'mutual_fund') {
      categoryCount[asset.category] = (categoryCount[asset.category] || 0) + 1;
    }
  }

  for (const [category, count] of Object.entries(categoryCount)) {
    if (count! > 3) {
      const label = CATEGORY_LABELS[category as FundCategory] || category;
      insights.push({
        id: nextId(),
        title: `Too Many ${label} Funds`,
        description: `You have ${count} funds in the ${label} category. Holding more than 3 funds in the same category leads to over-diversification and makes tracking harder. Consider consolidating.`,
        severity: 'warning',
        category: 'Duplication',
      });
    }
  }

  return insights;
}

/**
 * Rule 3: Flag funds whose returns are below category average
 */
function checkUnderperformance(assets: Asset[]): Insight[] {
  const insights: Insight[] = [];
  const mutualFunds = assets.filter((a) => a.type === 'mutual_fund' && a.category);

  const categoryReturns: Record<string, { totalReturn: number; count: number }> = {};

  for (const fund of mutualFunds) {
    const cat = fund.category!;
    const returnPct =
      fund.investedAmount > 0
        ? ((fund.currentValue - fund.investedAmount) / fund.investedAmount) * 100
        : 0;

    if (!categoryReturns[cat]) {
      categoryReturns[cat] = { totalReturn: 0, count: 0 };
    }
    categoryReturns[cat].totalReturn += returnPct;
    categoryReturns[cat].count += 1;
  }

  for (const fund of mutualFunds) {
    const cat = fund.category!;
    const stats = categoryReturns[cat];
    if (!stats || stats.count <= 1) continue;

    const avgReturn = stats.totalReturn / stats.count;
    const fundReturn =
      fund.investedAmount > 0
        ? ((fund.currentValue - fund.investedAmount) / fund.investedAmount) * 100
        : 0;

    if (fundReturn < avgReturn - 5) {
      const label = CATEGORY_LABELS[cat as FundCategory] || cat;
      insights.push({
        id: nextId(),
        title: `Underperforming: ${fund.name}`,
        description: `${fund.name} has returned ${fundReturn.toFixed(1)}%, which is below the ${label} category average of ${avgReturn.toFixed(1)}%. Consider reviewing or switching to a better-performing fund.`,
        severity: 'danger',
        category: 'Performance',
      });
    }
  }

  return insights;
}

/**
 * Rule 4: Warn if any single asset exceeds 40% of total portfolio
 */
function checkConcentrationRisk(assets: Asset[], totalValue: number): Insight[] {
  const insights: Insight[] = [];

  for (const asset of assets) {
    const percent = (asset.currentValue / totalValue) * 100;
    if (percent > 40) {
      insights.push({
        id: nextId(),
        title: `Concentration Risk: ${asset.name}`,
        description: `${asset.name} makes up ${percent.toFixed(1)}% of your portfolio. Having more than 40% in a single asset increases risk. Consider diversifying.`,
        severity: 'danger',
        category: 'Risk',
      });
    }
  }

  return insights;
}

/**
 * Rule 5: Suggest international diversification if missing
 */
function checkInternationalExposure(assets: Asset[]): Insight[] {
  const hasInternational = assets.some(
    (a) =>
      (a.category === 'international' && a.currentValue > 0) ||
      (a.type === 'us_stock' && a.currentValue > 0)
  );

  if (!hasInternational && assets.length > 0) {
    return [
      {
        id: nextId(),
        title: 'No International Exposure',
        description:
          'Your portfolio has no international fund or US stock allocation. Consider adding international equity funds or fractional US stocks for geographical diversification.',
        severity: 'info',
        category: 'Diversification',
      },
    ];
  }
  return [];
}

/**
 * Rule 6: SIP-specific checks
 */
function checkSIPInsights(sips: SIPRecord[]): Insight[] {
  const insights: Insight[] = [];

  const now = new Date();
  for (const sip of sips) {
    const start = new Date(sip.startDate);
    const monthsDiff =
      (now.getFullYear() - start.getFullYear()) * 12 +
      (now.getMonth() - start.getMonth());

    if (monthsDiff < 3 && sip.isActive) {
      insights.push({
        id: nextId(),
        title: `New SIP: ${sip.fundName}`,
        description: `Your SIP in ${sip.fundName} is only ${monthsDiff} month(s) old. Give it at least 12-18 months before evaluating performance.`,
        severity: 'info',
        category: 'SIP',
      });
    }
  }

  return insights;
}

/**
 * Rule 7: Gold allocation check (gold_etf + sgb > 20%)
 */
function checkGoldAllocation(assets: Asset[], totalValue: number): Insight[] {
  const goldValue = assets
    .filter(
      (a) =>
        a.stockCategory === 'gold_etf' || a.stockCategory === 'sgb'
    )
    .reduce((sum, a) => sum + a.currentValue, 0);

  const goldPercent = (goldValue / totalValue) * 100;

  if (goldPercent > 20) {
    return [
      {
        id: nextId(),
        title: 'High Gold Allocation',
        description: `Gold (ETF + SGB) makes up ${goldPercent.toFixed(1)}% of your portfolio. While gold is a safe haven, more than 20% may reduce overall growth. Consider rebalancing towards equities.`,
        severity: 'warning',
        category: 'Allocation',
      },
    ];
  }
  return [];
}

/**
 * Rule 8: Crypto exposure check (>10%)
 */
function checkCryptoExposure(assets: Asset[], totalValue: number): Insight[] {
  const cryptoValue = assets
    .filter((a) => a.type === 'crypto')
    .reduce((sum, a) => sum + a.currentValue, 0);

  const cryptoPercent = (cryptoValue / totalValue) * 100;

  if (cryptoPercent > 10) {
    return [
      {
        id: nextId(),
        title: 'High Crypto Exposure',
        description: `Crypto makes up ${cryptoPercent.toFixed(1)}% of your portfolio. Most advisors recommend keeping crypto under 5-10% due to extreme volatility.`,
        severity: 'warning',
        category: 'Risk',
      },
    ];
  }
  return [];
}

/**
 * Rule 9: EPF/PPF quarterly update reminder
 */
function checkPFUpdateReminder(assets: Asset[]): Insight[] {
  const insights: Insight[] = [];

  for (const asset of assets) {
    if (asset.type === 'epf' || asset.type === 'ppf') {
      const updatedAt = new Date(asset.updatedAt);
      const now = new Date();
      const daysSinceUpdate = Math.floor(
        (now.getTime() - updatedAt.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceUpdate > 90) {
        insights.push({
          id: nextId(),
          title: `Update ${asset.type.toUpperCase()} Balance`,
          description: `Your ${asset.type.toUpperCase()} balance hasn't been updated in ${daysSinceUpdate} days. Login to your ${asset.type === 'epf' ? 'EPFO' : 'bank'} portal and update the current balance for accurate tracking.`,
          severity: 'info',
          category: 'Housekeeping',
        });
      }
    }
  }

  return insights;
}

/**
 * Rule 10: Broker concentration — >80% of equity on one broker
 */
function checkBrokerConcentration(assets: Asset[]): Insight[] {
  const equityAssets = assets.filter((a) => a.type === 'stock' && a.platform);
  if (equityAssets.length < 2) return [];

  const totalEquity = equityAssets.reduce((s, a) => s + a.currentValue, 0);
  if (totalEquity === 0) return [];

  const byPlatform: Record<string, number> = {};
  for (const a of equityAssets) {
    const p = a.platform || 'manual';
    byPlatform[p] = (byPlatform[p] || 0) + a.currentValue;
  }

  for (const [platform, value] of Object.entries(byPlatform)) {
    const pct = (value / totalEquity) * 100;
    if (pct > 80 && Object.keys(byPlatform).length > 1) {
      return [
        {
          id: nextId(),
          title: `Broker Concentration: ${platform.charAt(0).toUpperCase() + platform.slice(1)}`,
          description: `${pct.toFixed(0)}% of your Indian stock portfolio is on ${platform}. Consider diversifying across brokers to reduce platform risk.`,
          severity: 'info',
          category: 'Diversification',
        },
      ];
    }
  }
  return [];
}

/**
 * Rule 11: US Stock currency risk (>15%)
 */
function checkUSStockExposure(assets: Asset[], totalValue: number): Insight[] {
  const usValue = assets
    .filter((a) => a.type === 'us_stock')
    .reduce((sum, a) => sum + a.currentValue, 0);

  const usPct = (usValue / totalValue) * 100;

  if (usPct > 15) {
    return [
      {
        id: nextId(),
        title: 'US Stock Currency Risk',
        description: `US stocks make up ${usPct.toFixed(1)}% of your portfolio. While international diversification is great, remember that USD/INR fluctuations add currency risk. Keep this in mind for rebalancing.`,
        severity: 'info',
        category: 'Risk',
      },
    ];
  }
  return [];
}
