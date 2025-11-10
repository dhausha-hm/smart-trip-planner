import React from 'react';
import { motion, Variants } from 'framer-motion';
import { ItineraryDay, WeatherInfo } from '../types';
import { SunnyIcon, CloudyIcon, PartlyCloudyIcon, RainyIcon, ThunderstormIcon, SnowyIcon, WindyIcon } from './Icons';

interface ItineraryCardProps {
    dayPlan: ItineraryDay;
    index: number;
}

const getWeatherIcon = (iconName: WeatherInfo['icon'], className: string) => {
    switch (iconName) {
        case 'sunny': return <SunnyIcon className={className} />;
        case 'cloudy': return <CloudyIcon className={className} />;
        case 'partly-cloudy': return <PartlyCloudyIcon className={className} />;
        case 'rainy': return <RainyIcon className={className} />;
        case 'thunderstorm': return <ThunderstormIcon className={className} />;
        case 'snowy': return <SnowyIcon className={className} />;
        case 'windy': return <WindyIcon className={className} />;
        default: return <PartlyCloudyIcon className={className} />;
    }
}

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

const ItineraryCard: React.FC<ItineraryCardProps> = ({ dayPlan }) => {
    return (
        <motion.div
            variants={itemVariants}
            className="bg-gray-900/70 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden transition-shadow duration-300 ease-in-out border border-primary-900/50 hover:shadow-primary-950/30 hover:shadow-xl"
        >
            <div className="bg-gray-950/50 text-white px-6 py-4 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center">
                    <div className="bg-primary-600 text-white rounded-full h-10 w-10 flex items-center justify-center font-bold text-lg mr-4 flex-shrink-0">{dayPlan.day}</div>
                    <h3 className="text-xl font-bold truncate">{dayPlan.title}</h3>
                </div>
                {dayPlan.weather && (
                     <div className="flex items-center space-x-2 text-sm text-gray-300">
                        {getWeatherIcon(dayPlan.weather.icon, "w-6 h-6 text-yellow-400")}
                        <span className="font-semibold">{dayPlan.weather.temperature}°C</span>
                        <span className="hidden md:inline text-gray-400">{dayPlan.weather.condition}</span>
                    </div>
                )}
            </div>
            <div className="p-6">
                <div>
                    <h4 className="font-semibold text-gray-200 mb-4 text-lg">Activities:</h4>
                    <div className="pl-4">
                        <ul className="space-y-3 list-disc list-inside text-gray-300">
                            {dayPlan.activities.map((activity, index) => (
                               <li key={index}>{activity.description}</li>
                            ))}
                        </ul>
                    </div>
                </div>
                <div className="mt-6 pt-4 border-t border-primary-900/50">
                    <h4 className="font-semibold text-gray-200 mb-2 text-lg">Food Suggestions:</h4>
                    <p className="text-gray-300">{dayPlan.foodSuggestions}</p>
                </div>
            </div>
        </motion.div>
    );
};

export default ItineraryCard;