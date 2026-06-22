/**
 * Formats a number as a currency string based on the provided currency code.
 * Uses the browser's Intl.NumberFormat for correct localization.
 * 
 * @param {number} amount - The amount to format
 * @param {string} currencyCode - The ISO currency code (e.g., 'USD', 'INR')
 * @returns {string} The formatted currency string
 */
export const formatCurrency = (amount, currencyCode = 'USD') => {
    if (!currencyCode) currencyCode = 'USD';

    // Safety check for amount
    const value = parseFloat(amount);
    if (isNaN(value)) return new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode }).format(0);

    try {
        let locale = 'en-US';
        if (currencyCode === 'INR') locale = 'en-IN';
        else if (currencyCode === 'GBP') locale = 'en-GB';
        else if (currencyCode === 'EUR') locale = 'en-IE';

        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: currencyCode,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    } catch (error) {
        console.error("Currency Format Error:", error);
        return `${currencyCode} ${value.toFixed(2)}`;
    }
};
