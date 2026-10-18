import React from 'react';

export const IconReplay10: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {/* Circular Rewind Arc */}
    <path d="M4 12a8 8 0 0 1 14.93-4M4 5v7h7" />
    <path d="M20 12a8 8 0 0 1-8 8 7.96 7.96 0 0 1-5.66-2.34" />
    {/* Crisp "10" Centered Digits */}
    <text
      x="12"
      y="14.5"
      fill="currentColor"
      stroke="none"
      fontSize="7.5"
      fontWeight="700"
      fontFamily="Inter, system-ui, sans-serif"
      textAnchor="middle"
      alignmentBaseline="middle"
    >
      10
    </text>
  </svg>
);

export const IconForward10: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {/* Circular Forward Arc */}
    <path d="M20 12a8 8 0 0 0-14.93-4M20 5v7h-7" />
    <path d="M4 12a8 8 0 0 0 8 8 7.96 7.96 0 0 0 5.66-2.34" />
    {/* Crisp "10" Centered Digits */}
    <text
      x="12"
      y="14.5"
      fill="currentColor"
      stroke="none"
      fontSize="7.5"
      fontWeight="700"
      fontFamily="Inter, system-ui, sans-serif"
      textAnchor="middle"
      alignmentBaseline="middle"
    >
      10
    </text>
  </svg>
);
