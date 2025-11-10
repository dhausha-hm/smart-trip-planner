
import React from 'react';
import { motion } from 'framer-motion';
import { Budget, Currency } from '../types';

interface BudgetViewProps {
    budget: Budget;
}

const currencySymbols: Record<Currency, string> = {
    USD: '$',
    EUR: '€',
    INR: '₹',
};

const BudgetItem: React.FC<{ label: string; value: number; currencySymbol: string }> = ({ label, value, currencySymbol }) => (
    <div className="flex justify-between items-center py-4 border-b border-primary-900/50">
        <span className="text-gray-300">{label}</span>
        <span className="font-semibold text-gray-100">{currencySymbol}{value.toLocaleString()}</span>
    </div>
);

const BudgetView: React.FC<BudgetViewProps> = ({ budget }) => {
    const symbol = currencySymbols[budget.currency] || '$';

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="bg-gray-900/70 backdrop-blur-sm rounded-xl shadow-lg p-6 md:p-8 max-w-2xl mx-auto border border-primary-900/50"
        >
            <h3 className="text-2xl font-bold text-white text-center mb-6">Estimated Budget ({budget.currency})</h3>
            <div className="space-y-2">
                <BudgetItem label="Flights" value={budget.flights} currencySymbol={symbol} />
                <BudgetItem label="Accommodation" value={budget.accommodation} currencySymbol={symbol} />
                <BudgetItem label="Food" value={budget.food} currencySymbol={symbol} />
                <BudgetItem label="Activities" value={budget.activities} currencySymbol={symbol} />
                <BudgetItem label="Miscellaneous" value={budget.miscellaneous} currencySymbol={symbol} />
            </div>
            <div className="mt-6 pt-6 border-t-2 border-dashed border-primary-800 flex justify-between items-center">
                <span className="text-xl font-bold text-white">Total Estimated Cost</span>
                <span className="text-3xl font-extrabold text-primary-400">{symbol}{budget.total.toLocaleString()}</span>
            </div>
        </motion.div>
    );
};

export default BudgetView;