
import React from 'react';
import { motion, Variants } from 'framer-motion';
import { Flight, Currency } from '../types';
import { TimeIcon, ExternalLinkIcon } from './Icons';

interface FlightCardProps {
    flight: Flight;
    currency: Currency;
    index: number;
    days: string;
}

const currencySymbols: Record<Currency, string> = {
    USD: '$',
    EUR: '€',
    INR: '₹',
};

const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: {
        type: 'spring',
        stiffness: 100
    }
  }
};

const FlightCard: React.FC<FlightCardProps> = ({ flight, currency, days }) => {
    const symbol = currencySymbols[currency] || '$';

    const fallbackLogo = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2U9IiM4MThjZjgiPjxwYXRoIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgZD0iTTEyIDE5bDkgMi05LTE4LTkgMTggOS0yem0wIDB2LTgiIC8+PC9zdmc+';

    const handleLogoError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        const target = e.currentTarget;
        // Prevent an infinite loop if the fallback itself is broken
        if (target.src !== fallbackLogo) {
            target.src = fallbackLogo;
            target.style.padding = '0.5rem';
        }
    };

    const getSkyscannerUrl = () => {
        const tripDuration = parseInt(days, 10);
        if (isNaN(tripDuration) || tripDuration < 1) {
            return '#'; // Fallback for invalid duration
        }

        const departDate = new Date();
        // Set to the 1st of the next month to ensure the search is for future dates
        departDate.setDate(1);
        departDate.setMonth(departDate.getMonth() + 1);

        const returnDate = new Date(departDate);
        returnDate.setDate(departDate.getDate() + tripDuration);

        const formatDate = (date: Date): string => {
            const year = date.getFullYear().toString().slice(-2);
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const day = date.getDate().toString().padStart(2, '0');
            return `${year}${month}${day}`;
        };
        
        const originCode = flight.originAirportCode?.toLowerCase();
        const destinationCode = flight.destinationAirportCode?.toLowerCase();
        
        if (!originCode || !destinationCode) return '#';

        return `https://www.skyscanner.com/transport/flights/${originCode}/${destinationCode}/${formatDate(departDate)}/${formatDate(returnDate)}/`;
    };

    const bookingUrl = getSkyscannerUrl();

    return (
        <motion.div 
            variants={itemVariants}
            whileHover={{ scale: 1.03, transition: { type: 'spring', stiffness: 300 } }}
            className="bg-gray-900/70 backdrop-blur-sm rounded-xl shadow-lg p-6 flex flex-col justify-between transition-shadow duration-300 ease-in-out border border-primary-900/50 hover:shadow-primary-950/30 hover:shadow-xl"
        >
            <div>
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                        <img 
                            src={flight.airlineLogoUrl} 
                            alt={`${flight.airline} logo`} 
                            className="w-12 h-12 object-contain bg-white rounded-lg p-1"
                            loading="lazy"
                            onError={handleLogoError}
                        />
                        <div>
                            <p className="text-lg font-bold text-white leading-tight">{flight.airline}</p>
                            <p className="text-sm text-gray-400">{flight.stops} {flight.stops === 1 ? 'stop' : 'stops'}</p>
                        </div>
                    </div>
                    <div className="text-right flex-shrink-0 pl-2">
                        <p className="text-2xl font-bold text-primary-400">{symbol}{flight.price.toLocaleString()}</p>
                        <p className="text-sm text-gray-400">Round trip</p>
                    </div>
                </div>
                <div className="mt-4 pt-4 border-t border-primary-900/50 flex justify-between items-center text-gray-300">
                    <div className="flex items-center space-x-2">
                        <span className="font-semibold">{flight.departureTime}</span>
                        <span>&rarr;</span>
                        <span className="font-semibold">{flight.arrivalTime}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <TimeIcon className="w-5 h-5 text-gray-500" />
                        <span>{flight.duration}</span>
                    </div>
                </div>
            </div>
            <div className="mt-6 flex justify-end">
                 <motion.a 
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    href={bookingUrl} target="_blank" rel="noopener noreferrer" 
                    className="inline-flex items-center justify-center bg-primary-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-all duration-300"
                 >
                    Book on Skyscanner
                    <ExternalLinkIcon className="w-4 h-4 ml-2" />
                </motion.a>
            </div>
        </motion.div>
    );
};

export default FlightCard;
