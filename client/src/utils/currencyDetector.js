export const getDetectedCurrency = () => {
    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        console.log('🕵️ Detecting Currency... Timezone:', tz);

        let currency = 'USD';

        // 1. Timezone Matching
        if (tz) {
            if (tz.includes('Kolkata') || tz.includes('Calcutta') || tz.includes('Asia/Colombo')) currency = 'INR';
            else if (tz.includes('London') || tz.includes('Europe/London')) currency = 'GBP';
            else if (tz.includes('Europe') && !tz.includes('London')) currency = 'EUR';
            else if (tz.includes('New_York') || tz.includes('Los_Angeles') || tz.includes('Chicago') || tz.includes('America')) currency = 'USD';
        }

        // 2. Locale Fallback
        if (currency === 'USD' && navigator.language) {
            const locale = navigator.language;
            if (locale === 'en-IN' || locale === 'hi-IN') currency = 'INR';
            if (locale === 'en-GB') currency = 'GBP';
        }

        return { currency, timezone: tz || 'UTC' };

    } catch (error) {
        console.error('Currency Detection Failed:', error);
        return { currency: 'USD', timezone: 'UTC' };
    }
};

export const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
    }).format(amount);
};
