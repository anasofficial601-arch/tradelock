/**
 * Formats a number as a currency string based on the provided currency code.
 * Uses the browser's Intl.NumberFormat for correct localization.
 * 
 * @param {number} amount - The amount to format
 * @param {string} currencyCode - The ISO currency code (e.g., 'USD', 'INR')
 * @returns {string} The formatted currency string
 */
export const formatCurrency = (amount, currencyCode = 'USD') => {
    // Handle invalid inputs
    if (typeof amount !== 'number' || isNaN(amount)) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currencyCode || 'USD'
        }).format(0);
    }

    try {
        // Special locale handling for certain currencies if needed, 
        // otherwise default to 'en-US' which covers most standard formatting.
        // For INR, 'en-IN' is better to show Lakhs/Crores.
        let locale = 'en-US';
        if (currencyCode === 'INR') {
            locale = 'en-IN';
        } else if (currencyCode === 'GBP') {
            locale = 'en-GB';
        } else if (currencyCode === 'EUR') {
            locale = 'en-IE'; // or de-DE, etc.
        }

        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: currencyCode,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    } catch (error) {
        console.error("Currency Format Error:", error);
        // Fallback
        return `$${amount.toFixed(2)}`;
    }
};
