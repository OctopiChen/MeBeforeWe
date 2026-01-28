import React from 'react';

const Loading: React.FC = () => {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="relative">
                <div className="w-16 h-16 border-4 border-gray-200 border-t-primary rounded-full animate-spin"></div>
                <p className="mt-4 text-textSecondary text-center">載入中...</p>
            </div>
        </div>
    );
};

export default Loading;
