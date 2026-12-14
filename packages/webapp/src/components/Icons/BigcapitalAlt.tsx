import React from 'react';
import { App } from '@/constants/app';

interface BigcapitalAltProps extends React.SVGProps<SVGSVGElement> {}

/**
 * Renders the white-label minimalist gold brand mark and dynamic application name.
 */
export function BigcapitalAlt({
  color = 'currentColor',
  width = 240,
  height = 38,
  ...props
}: BigcapitalAltProps) {
  return (
    <svg
      data-icon="bigcapital-alt"
      width={width}
      height={height}
      viewBox="0 0 280 42"
      role="img"
      aria-label={App.app_name}
      {...props}
    >
      <desc>{App.app_name}</desc>
      <g transform="translate(2 3)">
        <polygon
          points="18,1 35,18 18,35 1,18"
          fill="none"
          stroke="#C5A059"
          strokeWidth="2.2"
        />
        <polygon
          points="18,6.5 29.5,18 18,29.5 6.5,18"
          fill="#C5A059"
          fillOpacity="0.18"
        />
        <path
          d="M18 9L26.5 24.5H22.2L18 16.4L13.8 24.5H9.5L18 9Z"
          fill="#E6C983"
        />
        <rect x="14.5" y="22.2" width="7" height="2.3" rx="1" fill="#C5A059" />
      </g>
      <text
        x="48"
        y="26.5"
        fill={color}
        fontFamily="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
        fontSize="16.5"
        fontWeight="600"
        letterSpacing="0.8"
      >
        {App.app_name}
      </text>
    </svg>
  );
}
