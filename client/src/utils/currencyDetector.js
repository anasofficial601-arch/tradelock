/**
 * Automatically detects the user's currency based on the browser's locale.
 * @returns {string} - The detected currency code (USD, INR, EUR, GBP, JPY)
 */
export const getDetectedCurrency = () => {
    try {
        // 1. Priority: Timezone (More accurate for location)
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

        if (timeZone) {
            if (timeZone.includes('Calcutta') || timeZone.includes('Kolkata') || timeZone.includes('India')) {
                return 'INR';
            }
            if (timeZone.includes('London')) {
                return 'GBP';
            }
            if (timeZone.includes('Europe')) { // Covers most EU zones like Europe/Paris, Europe/Berlin
                return 'EUR';
            }
            if (timeZone.includes('Tokyo')) {
                return 'JPY';
            }
            if (timeZone.includes('America') || timeZone.includes('US') || timeZone.includes('New_York') || timeZone.includes('Los_Angeles') || timeZone.includes('Chicago')) {
                return 'USD';
            }
        }
    } catch (e) {
        console.warn("Timezone detection failed", e);
    }

    // 2. Fallback: Browser Locale (Less accurate if user sets language to en-US)
    const locale = navigator.language || navigator.userLanguage || 'en-US';
    const localeStr = String(locale);

    if (localeStr.includes('IN') || localeStr === 'hi') return 'INR';
    if (localeStr.includes('GB') || localeStr === 'en-GB') return 'GBP';
    if (
        localeStr.includes('DE') ||
        localeStr.includes('FR') ||
        localeStr.includes('ES') ||
        localeStr.includes('IT') ||
        localeStr.includes('NL')
    ) return 'EUR';
    if (localeStr.includes('JP') || localeStr === 'ja') return 'JPY';

    // 3. Default
    return 'USD';
};
