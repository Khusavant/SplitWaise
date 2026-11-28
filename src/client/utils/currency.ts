// =============================================================================
// SplitWaise: Multi-Currency & Indian Rupee (INR) Utility
// =============================================================================

export interface CurrencyConfig {
  code: string;
  symbol: string;
  name: string;
  locale: string;
}

export const SUPPORTED_CURRENCIES: Record<string, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee (₹)', locale: 'en-IN' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar ($)', locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro (€)', locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound (£)', locale: 'en-GB' },
  AED: { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham (AED)', locale: 'ar-AE' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen (¥)', locale: 'ja-JP' },
};

const DEFAULT_CURRENCY = 'INR';

export function getActiveCurrency(): string {
  try {
    const saved = localStorage.getItem('splitwaise_active_currency');
    if (saved && SUPPORTED_CURRENCIES[saved]) {
      return saved;
    }
  } catch (e) {
    // fallback
  }
  return DEFAULT_CURRENCY;
}

export function setActiveCurrency(currencyCode: string): void {
  try {
    if (SUPPORTED_CURRENCIES[currencyCode]) {
      localStorage.setItem('splitwaise_active_currency', currencyCode);
    }
  } catch (e) {
    // fallback
  }
}

export function getCurrencySymbol(currencyCode?: string): string {
  const code = currencyCode || getActiveCurrency();
  return SUPPORTED_CURRENCIES[code]?.symbol || '₹';
}

export function formatCurrency(amount: number, currencyCode?: string): string {
  const code = currencyCode || getActiveCurrency();
  const config = SUPPORTED_CURRENCIES[code] || SUPPORTED_CURRENCIES.INR;
  const absAmount = Math.abs(amount);

  try {
    const formatted = new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: config.code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(absAmount);

    return amount < 0 ? `-${formatted}` : formatted;
  } catch (e) {
    const fallbackFormatted = `${config.symbol}${absAmount.toFixed(2)}`;
    return amount < 0 ? `-${fallbackFormatted}` : fallbackFormatted;
  }
}
