
import React, { useState, useCallback, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { motion, AnimatePresence } from 'framer-motion';

import { generateTravelPlan } from './services/geminiService';
import { TravelPlan, Tab, TravelStyle, Currency } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import Loader from './components/Loader';
import ItineraryCard from './components/ItineraryCard';
import FlightCard from './components/FlightCard';
import HotelCard from './components/HotelCard';
import BudgetView from './components/BudgetView';
import PrintablePlan from './components/PrintablePlan';
import { ItineraryIcon, FlightIcon, HotelIcon, BudgetIcon, DownloadIcon } from './components/Icons';

const loadingMessages = [
    'Scouting the best locations...',
    'Packing your virtual bags...',
    'Charting your adventure...',
    'Negotiating with virtual airlines...',
    'Finding the perfect photo spots...',
];

const defaultBanner = 'https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?q=80&w=2070&auto=format&fit=crop';

const App: React.FC = () => {
    const [origin, setOrigin] = useState<string>('New York');
    const [destination, setDestination] = useState<string>('Paris');
    const [days, setDays] = useState<string>('7');
    const [travelStyle, setTravelStyle] = useState<TravelStyle>('Comfort');
    const [currency, setCurrency] = useState<Currency>('USD');
    const [travelPlan, setTravelPlan] = useState<TravelPlan | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDownloading, setIsDownloading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>('itinerary');
    const [currentLoadingMessage, setCurrentLoadingMessage] = useState(loadingMessages[0]);

    useEffect(() => {
        let interval: number | undefined;
        if (isLoading) {
            let i = 0;
            interval = window.setInterval(() => {
                i = (i + 1) % loadingMessages.length;
                setCurrentLoadingMessage(loadingMessages[i]);
            }, 2500);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isLoading]);


    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!destination || !days || !origin) {
            setError('Please fill in all fields.');
            return;
        }

        const numDays = parseInt(days, 10);
        if (isNaN(numDays) || numDays < 1) {
            setError('The trip duration must be at least 1 day.');
            return;
        }
        if (numDays > 15) {
            setError('Trip duration cannot exceed 15 days.');
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setTravelPlan(null);
        try {
            const plan = await generateTravelPlan(origin, destination, numDays, travelStyle, currency);
            setTravelPlan(plan);
            setActiveTab('itinerary');
        } catch (err) {
            console.error(err);
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unexpected error occurred. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    }, [origin, destination, days, travelStyle, currency]);

    const handleDownload = async () => {
        if (!travelPlan) return;
        setIsDownloading(true);

        const printableElement = document.createElement('div');
        printableElement.style.position = 'absolute';
        printableElement.style.left = '-9999px';
        printableElement.style.width = '1024px';
        document.body.appendChild(printableElement);

        const root = ReactDOM.createRoot(printableElement);
        root.render(<PrintablePlan plan={travelPlan} />);
        
        await new Promise(resolve => setTimeout(resolve, 3000));

        try {
            const canvas = await html2canvas(printableElement, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                logging: false,
            });
            const imgData = canvas.toDataURL('image/png');

            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfPageHeight = pdf.internal.pageSize.getHeight();
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            const ratio = canvasHeight / canvasWidth;
            const pdfHeight = pdfWidth * ratio;
            
            let heightLeft = pdfHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
            heightLeft -= pdfPageHeight;

            while (heightLeft > 0) {
              position -= pdfPageHeight;
              pdf.addPage();
              pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
              heightLeft -= pdfPageHeight;
            }
            
            pdf.save(`AI_TRAVEL_AGENT-${destination.replace(/\s+/g, '_')}-Plan.pdf`);
        } catch (err) {
            console.error("Failed to generate PDF:", err);
            setError("Could not generate the PDF. Please try again.");
        } finally {
            root.unmount();
            document.body.removeChild(printableElement);
            setIsDownloading(false);
        }
    };
    
    const containerVariants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: 0.1
        }
      }
    };

    const itemVariants = {
      hidden: { y: 20, opacity: 0 },
      visible: { y: 0, opacity: 1 }
    };

    const renderContent = () => {
        if (!travelPlan) return null;
        switch (activeTab) {
            case 'itinerary':
                return (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
                        {travelPlan.itinerary.map((day, index) => (
                            <ItineraryCard key={day.day} dayPlan={day} index={index} />
                        ))}
                    </motion.div>
                );
            case 'flights':
                return (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {travelPlan.flights.map((flight, index) => (
                            <FlightCard key={index} flight={flight} currency={travelPlan.budget.currency} index={index} days={days} />
                        ))}
                    </motion.div>
                );
            case 'hotels':
                return (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {travelPlan.hotels.map((hotel, index) => (
                            <HotelCard key={index} hotel={hotel} currency={travelPlan.budget.currency} index={index} destination={destination} days={days} />
                        ))}
                    </motion.div>
                );
            case 'budget':
                return <BudgetView budget={travelPlan.budget} />;
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen font-sans text-gray-200">
            <Header />
            <main className="container mx-auto px-4 py-8 md:py-12">
                <div className="max-w-4xl mx-auto">
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="bg-gray-900/50 backdrop-blur-xl p-8 rounded-2xl shadow-2xl shadow-primary-950/20 border border-primary-900/50"
                    >
                        <h2 className="text-3xl font-bold text-white mb-2">Trip Your Next Adventure</h2>
                        <p className="text-gray-300 mb-8">Let our AI assistant build the perfect trip for you.</p>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div>
                                    <label htmlFor="origin" className="block text-sm font-medium text-gray-300 mb-1">From</label>
                                    <input id="origin" type="text" value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="e.g., New York" className="w-full px-4 py-2 bg-gray-950/80 border border-primary-900 rounded-lg shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-white placeholder-gray-500" />
                                </div>
                                <div>
                                    <label htmlFor="destination" className="block text-sm font-medium text-gray-300 mb-1">To</label>
                                    <input id="destination" type="text" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="e.g., Paris" className="w-full px-4 py-2 bg-gray-950/80 border border-primary-900 rounded-lg shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-white placeholder-gray-500" />
                                </div>
                                <div>
                                    <label htmlFor="days" className="block text-sm font-medium text-gray-300 mb-1">Days</label>
                                    <input id="days" type="number" value={days} onChange={(e) => setDays(e.target.value)} placeholder="e.g., 7" className="w-full px-4 py-2 bg-gray-950/80 border border-primary-900 rounded-lg shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition text-white placeholder-gray-500" min="1" max="15" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Travel Style</label>
                                    <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-950/80 p-1 border border-primary-900">
                                        {(['Value', 'Comfort', 'Luxury'] as TravelStyle[]).map((style) => (
                                            <button
                                                key={style}
                                                type="button"
                                                onClick={() => setTravelStyle(style)}
                                                className={`px-3 py-2 text-sm font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${travelStyle === style ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20' : 'text-gray-300 hover:bg-primary-900/60'}`}
                                                aria-pressed={travelStyle === style}
                                            >
                                                {style}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Currency</label>
                                    <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-950/80 p-1 border border-primary-900">
                                        {(['USD', 'EUR', 'INR'] as Currency[]).map((c) => (
                                            <button
                                                key={c}
                                                type="button"
                                                onClick={() => setCurrency(c)}
                                                className={`px-3 py-2 text-sm font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${currency === c ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20' : 'text-gray-300 hover:bg-primary-900/60'}`}
                                                aria-pressed={currency === c}
                                            >
                                                {c}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            
                            <div className="pt-2">
                                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={isLoading} className="w-full bg-primary-600 text-white font-bold py-3 px-4 rounded-lg shadow-lg shadow-primary-600/20 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-all duration-300 disabled:bg-gray-600 disabled:shadow-none disabled:cursor-not-allowed flex items-center justify-center text-lg">
                                    {isLoading ? <Loader small /> : 'Generate Plan'}
                                </motion.button>
                            </div>
                        </form>
                    </motion.div>

                    <AnimatePresence>
                        {error && (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="mt-6 bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-center"
                                role="alert"
                            >
                                {error}
                            </motion.div>
                        )}
                    </AnimatePresence>
                    
                    {isLoading && !travelPlan && (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mt-8 text-center"
                        >
                            <Loader /> 
                            <p className="mt-4 text-lg text-gray-300 transition-all duration-500">{currentLoadingMessage}</p>
                        </motion.div>
                    )}

                    <AnimatePresence>
                    {travelPlan && (
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="mt-12"
                        >
                            <div 
                                className="relative bg-cover bg-center rounded-xl shadow-lg p-8 md:p-12 mb-8 min-h-[300px] flex flex-col justify-end text-white border border-primary-900/50" 
                                style={{backgroundImage: `url(${travelPlan.destinationImageUrl || defaultBanner})`}}
                            >
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent rounded-xl"></div>
                                <motion.div 
                                  initial={{ opacity: 0, y: 20 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.7, delay: 0.5 }}
                                  className="relative z-10 flex justify-between items-end"
                                >
                                    <div>
                                        <h2 className="text-4xl md:text-5xl font-extrabold mb-2 drop-shadow-lg">{`Your ${travelStyle} Trip to ${destination}`}</h2>
                                        <p className="text-lg md:text-xl max-w-3xl drop-shadow-md">{travelPlan.tripSummary}</p>
                                    </div>
                                    <motion.button 
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handleDownload}
                                        disabled={isDownloading}
                                        className="hidden md:flex items-center bg-white/20 backdrop-blur-md text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed flex-shrink-0"
                                    >
                                        {isDownloading ? (
                                            <>
                                                <Loader small />
                                                <span className="ml-2">Saving...</span>
                                            </>
                                        ) : (
                                            <>
                                                <DownloadIcon className="w-5 h-5 mr-2" />
                                                Save Itinerary
                                            </>
                                        )}
                                    </motion.button>
                                </motion.div>
                            </div>
                            
                            <div className="bg-gray-900/60 backdrop-blur-lg rounded-xl shadow-md border border-primary-900/50 p-2 mb-8 sticky top-[20px] z-20">
                                <div className="flex justify-center space-x-1 md:space-x-2">
                                    {(['itinerary', 'flights', 'hotels', 'budget'] as Tab[]).map(tab => (
                                        <button key={tab} onClick={() => setActiveTab(tab)} className={`relative flex items-center justify-center font-semibold px-3 py-2 md:px-6 md:py-3 text-sm md:text-base rounded-lg transition-colors duration-300 w-full md:w-auto focus:outline-none focus-visible:ring-2 ring-primary-500 ${activeTab !== tab ? 'text-gray-300 hover:bg-primary-900/40' : ''}`}>
                                            {activeTab === tab && (
                                                <motion.div
                                                    layoutId="active-tab-indicator"
                                                    className="absolute inset-0 bg-primary-600 rounded-lg shadow-md shadow-primary-500/20"
                                                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                                />
                                            )}
                                            <span className="relative z-10 flex items-center text-white">
                                                {tab === 'itinerary' && <ItineraryIcon className="w-5 h-5 mr-2" />}
                                                {tab === 'flights' && <FlightIcon className="w-5 h-5 mr-2" />}
                                                {tab === 'hotels' && <HotelIcon className="w-5 h-5 mr-2" />}
                                                {tab === 'budget' && <BudgetIcon className="w-5 h-5 mr-2" />}
                                                <span className="capitalize">{tab}</span>
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeTab}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.3 }}
                                    className="min-h-[300px]"
                                >
                                    {renderContent()}
                                </motion.div>
                            </AnimatePresence>
                        </motion.div>
                    )}
                    </AnimatePresence>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default App;
