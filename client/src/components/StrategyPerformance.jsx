import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { getStrategyPerformance } from '../utils/analyticsHelpers';

const StrategyPerformance = ({ trades }) => {
    const data = useMemo(() => {
        return getStrategyPerformance(trades);
    }, [trades]);

    if (!data || data.length === 0) {
        return (
            <div className="w-full h-[300px] bg-gray-900 border border-gray-800 rounded-xl flex items-center justify-center p-6">
                <p className="text-gray-500 text-sm font-mono text-center">
                    NO STRATEGY DATA
                    <br />
                    <span className="text-xs text-gray-600">Record trades to see analytics</span>
                </p>
            </div>
        );
    }

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const item = payload[0].payload;
            return (
                <div className="bg-gray-900 border border-gray-700 p-3 rounded-lg shadow-xl z-50">
                    <p className="font-bold text-white mb-1">{label}</p>
                    <p className={`text-sm ${item.value >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        Net P&L: ${item.value.toFixed(2)}
                    </p>
                    <p className="text-xs text-blue-300 mt-1">
                        Win Rate: {item.winRate}%
                    </p>
                    <p className="text-xs text-gray-500">
                        Trades: {item.count}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="w-full h-[300px] bg-gray-900 border border-gray-800 rounded-xl p-4 shadow-lg flex flex-col">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider font-mono">
                    Strategy Performance
                </h3>
            </div>

            <div className="flex-1 w-full min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        layout="vertical"
                        data={data}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} horizontal={false} />
                        <XAxis
                            type="number"
                            stroke="#374151"
                            tickFormatter={(val) => `$${val}`}
                            tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'monospace' }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            dataKey="name"
                            type="category"
                            stroke="#374151"
                            tick={{ fill: '#9ca3af', fontSize: 11, fontWeight: 500 }}
                            tickLine={false}
                            axisLine={false}
                            width={100}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#374151', opacity: 0.1 }} />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                            {data.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.value >= 0 ? '#10b981' : '#ef4444'}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default StrategyPerformance;
