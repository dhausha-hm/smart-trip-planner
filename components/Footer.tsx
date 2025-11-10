import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="py-6 mt-12">
            <div className="container mx-auto text-center text-gray-400">
                <p>&copy; {new Date().getFullYear()} AI TRAVEL AGENT. All rights reserved.</p>
                <p className="text-sm mt-1">Created by Punith</p>
            </div>
        </footer>
    );
};

export default Footer;