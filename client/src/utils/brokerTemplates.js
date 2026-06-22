export const BROKER_TEMPLATES = {
    custom: {
        label: 'Generic / Custom CSV',
        category: 'General',
        dateFormat: null, // Let user choose
        mapping: null
    },
    // --- INTERNATIONAL ---
    ibkr: {
        label: 'Interactive Brokers (IBKR)',
        category: 'International',
        dateFormat: 'yyyy-MM-dd', // Usually ISO
        mapping: {
            date: 'Date/Time',
            symbol: 'Symbol',
            type: 'Buy/Sell',
            qty: 'Quantity',
            price: 'Trade Price',
            fees: 'Comm/Fee'
        }
    },
    metatrader: {
        label: 'MetaTrader 4/5',
        category: 'International',
        dateFormat: 'yyyy.MM.dd HH:mm:ss', // Common MT4 export format, varies but often with dots
        mapping: {
            date: 'Time',
            symbol: 'Symbol',
            type: 'Type',
            qty: 'Volume',
            price: 'Price'
        }
    },
    robinhood: {
        label: 'Robinhood',
        category: 'International',
        dateFormat: null, // RH csvs can be messy, often ISO
        mapping: {
            date: 'Activity Date',
            symbol: 'Symbol', // Or Instrument
            type: 'Trans Code', // often 'Buy' or 'Sell'
            qty: 'Quantity',
            price: 'Price'
        }
    },
    tradovate: {
        label: 'Tradovate',
        category: 'International',
        dateFormat: null,
        mapping: {
            date: 'Timestamp',
            symbol: 'Product',
            type: 'Side',
            qty: 'Qty',
            price: 'Price'
        }
    },
    // --- CRYPTO ---
    binance: {
        label: 'Binance',
        category: 'Crypto',
        dateFormat: 'yyyy-MM-dd', // Usually matches DB export
        mapping: {
            date: 'UTC_Time',
            symbol: 'Asset', // or Market
            type: 'Side',
            qty: 'Executed',
            price: 'Price'
        }
    },
    bybit: {
        label: 'Bybit',
        category: 'Crypto',
        dateFormat: null,
        mapping: {
            date: 'Time', // or transaction_time
            symbol: 'Symbol',
            type: 'Side',
            qty: 'Qty',
            price: 'Price'
        }
    },
    coinbase: {
        label: 'Coinbase',
        category: 'Crypto',
        dateFormat: null,
        mapping: {
            date: 'Timestamp',
            symbol: 'Asset',
            type: 'Transaction Type',
            qty: 'Quantity Used', // varies
            price: 'Price per Unit' // varies
        }
    },
    // --- INDIAN ---
    zerodha: {
        label: 'Zerodha (Console)',
        category: 'Indian',
        dateFormat: 'yyyy-MM-dd',
        mapping: {
            date: 'trade_date',
            symbol: 'symbol',
            type: 'trade_type',
            qty: 'quantity',
            price: 'price'
        }
    },
    upstox: {
        label: 'Upstox',
        category: 'Indian',
        dateFormat: 'dd-MM-yyyy',
        mapping: {
            date: 'Date',
            symbol: 'Ticker',
            type: 'Side',
            qty: 'Qty',
            price: 'Price'
        }
    },
    groww: {
        label: 'Groww',
        category: 'Indian',
        dateFormat: 'dd-MM-yyyy',
        mapping: {
            date: 'Date',
            symbol: 'Name', // or Script
            type: 'Type',
            qty: 'Quantity',
            price: 'Price'
        }
    }
};
