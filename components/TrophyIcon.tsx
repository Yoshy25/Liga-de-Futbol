
import React from 'react';

export const TrophyIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path
      fillRule="evenodd"
      d="M4.5 3.75a3 3 0 00-3 3v10.5a3 3 0 003 3h15a3 3 0 003-3V6.75a3 3 0 00-3-3h-15zm4.125 3a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5zm-3.875 3.75a.75.75 0 01.75-.75h13.5a.75.75 0 010 1.5h-13.5a.75.75 0 01-.75-.75zM12 12.75a.75.75 0 00-.75.75v2.25a.75.75 0 001.5 0v-2.25a.75.75 0 00-.75-.75zM10.5 15.75a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75z"
      clipRule="evenodd"
    />
    <path d="M12 2.25a.75.75 0 00-.75.75v.75h1.5V3a.75.75 0 00-.75-.75z" />
    <path
      fillRule="evenodd"
      d="M11.25 3.51a.75.75 0 01.75-.75h.01a.75.75 0 01.75.75v.75h-1.5V3.51zM12 5.25a.75.75 0 01-.75-.75V3.75h1.5v.75a.75.75 0 01-.75.75z"
      clipRule="evenodd"
    />
    <path d="M8.25 18.75a.75.75 0 01.75-.75h6a.75.75 0 010 1.5h-6a.75.75 0 01-.75-.75z" />
  </svg>
);
