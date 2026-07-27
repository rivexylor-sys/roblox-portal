import React from 'react';

interface RobloxIconProps {
  className?: string;
}

export function RobloxIcon({ className = 'w-4 h-4 shrink-0 fill-current text-red-500' }: RobloxIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Roblox Icon"
    >
      <path d="M5.25 0L24 5.25L18.75 24L0 18.75L5.25 0ZM11.625 9.125L9.125 12.375L12.375 14.875L14.875 11.625L11.625 9.125Z" />
    </svg>
  );
}
