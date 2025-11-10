
import React from 'react';

interface LoaderProps {
    small?: boolean;
}

const Loader: React.FC<LoaderProps> = ({ small = false }) => {
    const sizeClasses = small ? 'h-5 w-5 border-2' : 'h-12 w-12 border-4';
    return (
        <div className={`
            ${sizeClasses}
            border-primary-500
            border-t-transparent
            rounded-full
            animate-spin
            mx-auto
        `}></div>
    );
};

export default Loader;