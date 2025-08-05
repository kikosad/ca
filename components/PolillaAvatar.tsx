
import React from 'react';

type IconProps = {
    className?: string;
};

export const PolillaAvatar: React.FC<IconProps> = ({ className }) => (
    <svg
        className={className}
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
    >
        <g transform="translate(50, 50)">
            {/* Body */}
            <path
                d="M 0,-15 C 5,-10 5,10 0,15 C -5,10 -5,-10 0,-15 Z"
                className="text-brand-ink/80"
            />
            
            {/* Left Wing */}
            <path 
                d="M -5,-12 
                   C -30,-25 -50,0 -40,20 
                   C -30,40 -10,25 -5,8 Z"
                transform="rotate(-10)"
            />
            
            {/* Right Wing */}
            <path 
                d="M 5,-12 
                   C 30,-25 50,0 40,20 
                   C 30,40 10,25 5,8 Z"
                transform="rotate(10)"
            />

            {/* Antennae */}
            <path d="M -2, -15 Q -10, -25 -15, -30" stroke="currentColor" strokeWidth="2" fill="none" className="text-brand-ink/60" />
            <path d="M 2, -15 Q 10, -25 15, -30" stroke="currentColor" strokeWidth="2" fill="none" className="text-brand-ink/60" />
        </g>
    </svg>
);
