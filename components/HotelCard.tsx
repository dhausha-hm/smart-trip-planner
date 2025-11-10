
import React from 'react';
import { motion, Variants } from 'framer-motion';
import { Hotel, Currency } from '../types';
import { StarIcon, ExternalLinkIcon } from './Icons';

interface HotelCardProps {
    hotel: Hotel;
    currency: Currency;
    index: number;
    destination: string;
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

const HotelCard: React.FC<HotelCardProps> = ({ hotel, currency, destination, days }) => {
    const symbol = currencySymbols[currency] || '$';
    const fallbackImage = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070&auto=format&fit=crop';

    const getBookingUrl = () => {
        const tripDuration = parseInt(days, 10);
        if (isNaN(tripDuration) || tripDuration < 1) {
            return '#'; // Fallback for invalid duration
        }

        const checkinDate = new Date();
        // Set to the 1st of the next month to ensure the search is for a future date
        checkinDate.setDate(1);
        checkinDate.setMonth(checkinDate.getMonth() + 1);
        checkinDate.setHours(0, 0, 0, 0);

        const checkoutDate = new Date(checkinDate);
        checkoutDate.setDate(checkinDate.getDate() + tripDuration);

        const formatDate = (date: Date): string => {
            const year = date.getFullYear();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const day = date.getDate().toString().padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        
        return `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(destination)}&checkin=${formatDate(checkinDate)}&checkout=${formatDate(checkoutDate)}&group_adults=2&lang=en-us`;
    };

    const bookingUrl = getBookingUrl();

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        const target = e.currentTarget;
        // Prevent an infinite loop if the fallback image itself is broken
        if (target.src !== fallbackImage) {
            target.src = fallbackImage;
        }
    };

    return (
        <motion.div 
            variants={itemVariants}
            whileHover={{ y: -5, transition: { type: 'spring', stiffness: 300 } }}
            className="bg-gray-900/70 backdrop-blur-sm rounded-xl shadow-lg flex flex-col justify-between overflow-hidden transition-shadow duration-300 ease-in-out border border-primary-900/50 hover:shadow-primary-950/30 hover:shadow-xl"
        >
            <img 
                src={hotel.imageUrl || fallbackImage} 
                alt={`Photo of ${hotel.name}`} 
                className="w-full h-48 object-cover"
                loading="lazy"
                onError={handleImageError}
            />
            <div className="p-6 flex flex-col flex-grow">
                <div className="flex justify-between items-start">
                     <div>
                        <h4 className="text-xl font-bold text-white">{hotel.name}</h4>
                        <p className="text-sm bg-primary-950 text-primary-300 rounded-full px-2 py-0.5 inline-block mt-1">{hotel.style}</p>
                    </div>
                    <div className="flex items-center bg-yellow-400 text-black px-2 py-1 rounded-full text-sm font-bold flex-shrink-0">
                        <StarIcon className="w-4 h-4 mr-1"/>
                        <span>{hotel.rating.toFixed(1)}</span>
                    </div>
                </div>
                 <div className="mt-auto pt-6 flex justify-between items-center">
                     <p className="text-gray-300">
                        <span className="text-2xl font-bold text-primary-400">{symbol}{hotel.pricePerNight.toLocaleString()}</span>
                        <span className="text-sm">/night</span>
                    </p>
                    <motion.a 
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        href={bookingUrl} target="_blank" rel="noopener noreferrer" 
                        className="inline-flex items-center justify-center bg-primary-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-all duration-300"
                    >
                        Book on Booking.com
                        <ExternalLinkIcon className="w-4 h-4 ml-2" />
                    </motion.a>
                </div>
            </div>
        </motion.div>
    );
};

export default HotelCard;
