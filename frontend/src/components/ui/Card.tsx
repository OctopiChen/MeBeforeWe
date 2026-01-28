import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    hover?: boolean;
}

const Card: React.FC<CardProps> = ({
    children,
    className = '',
    onClick,
    hover = false,
}) => {
    const hoverStyles = hover
        ? 'hover:shadow-xl hover:-translate-y-1 cursor-pointer'
        : '';

    return (
        <div
            onClick={onClick}
            className={`bg-surface rounded-lg shadow-md p-6 transition-all duration-300 ${hoverStyles} ${className}`}
        >
            {children}
        </div>
    );
};

export default Card;
