
import React from 'react';
import { LogoIcon } from './Icons';

const Header: React.FC = () => {
    return (
        <header className="bg-gray-950/60 backdrop-blur-lg shadow-sm sticky top-0 z-30 border-b border-primary-900/30">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-center py-4">
                    <LogoIcon className="w-8 h-8 text-primary-500" />
                    <h1 className="ml-3 text-2xl font-bold text-white tracking-tight">
                        AI TRAVEL AGENT
                    </h1>
                </div>
            </div>
        </header>
    );
};

export default Header;