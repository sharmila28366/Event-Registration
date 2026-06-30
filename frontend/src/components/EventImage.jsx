import React from 'react';

const EventImage = ({ category, imageUrl, title }) => {
  if (imageUrl && imageUrl.trim().startsWith('http')) {
    return (
      <img
        src={imageUrl}
        alt={title}
        className="event-image"
        onError={(e) => {
          e.target.onerror = null;
          e.target.style.display = 'none';
        }}
      />
    );
  }

  // Generate SVG based on category
  const getGradientForCategory = (cat) => {
    switch (cat?.toLowerCase()) {
      case 'technology':
        return {
          from: '#4f46e5',
          to: '#06b6d4',
          pattern: (
            <>
              <circle cx="10%" cy="20%" r="40" fill="white" opacity="0.05" />
              <circle cx="80%" cy="80%" r="60" fill="white" opacity="0.05" />
              <path d="M 0,50 L 300,150 M 50,0 L 250,200 M 0,150 L 300,50" stroke="white" strokeWidth="1" opacity="0.1" strokeDasharray="5,5" />
              <rect x="30" y="30" width="10" height="10" fill="cyan" opacity="0.3" />
              <rect x="250" y="120" width="8" height="8" fill="indigo" opacity="0.3" />
            </>
          ),
        };
      case 'music':
        return {
          from: '#ec4899',
          to: '#8b5cf6',
          pattern: (
            <>
              <path d="M 10,100 Q 80,20 150,100 T 290,100" fill="none" stroke="white" strokeWidth="3" opacity="0.15" />
              <path d="M 10,130 Q 80,50 150,130 T 290,130" fill="none" stroke="white" strokeWidth="2" opacity="0.1" />
              <circle cx="50" cy="80" r="15" fill="white" opacity="0.08" />
              <circle cx="250" cy="120" r="25" fill="white" opacity="0.08" />
            </>
          ),
        };
      case 'sports':
        return {
          from: '#10b981',
          to: '#3b82f6',
          pattern: (
            <>
              <polygon points="0,0 120,0 60,200" fill="white" opacity="0.05" />
              <polygon points="180,0 300,200 240,200" fill="white" opacity="0.05" />
              <line x1="0" y1="180" x2="300" y2="40" stroke="white" strokeWidth="4" opacity="0.1" />
              <line x1="0" y1="160" x2="300" y2="20" stroke="white" strokeWidth="2" opacity="0.08" />
            </>
          ),
        };
      case 'education':
        return {
          from: '#f59e0b',
          to: '#d97706',
          pattern: (
            <>
              <circle cx="50%" cy="50%" r="80" fill="none" stroke="white" strokeWidth="1" opacity="0.1" />
              <circle cx="50%" cy="50%" r="50" fill="none" stroke="white" strokeWidth="2" opacity="0.08" />
              <rect x="40" y="80" width="220" height="2" fill="white" opacity="0.15" />
              <rect x="60" y="120" width="180" height="2" fill="white" opacity="0.1" />
            </>
          ),
        };
      case 'business':
        return {
          from: '#1e293b',
          to: '#475569',
          pattern: (
            <>
              <path d="M 0,200 L 100,120 L 180,150 L 300,50" fill="none" stroke="white" strokeWidth="3" opacity="0.15" />
              <path d="M 300,50 L 260,50 L 300,90" fill="white" opacity="0.2" stroke="white" strokeWidth="3" />
              <circle cx="100" cy="120" r="5" fill="white" opacity="0.3" />
              <circle cx="180" cy="150" r="5" fill="white" opacity="0.3" />
            </>
          ),
        };
      case 'arts':
        return {
          from: '#f43f5e',
          to: '#fb923c',
          pattern: (
            <>
              <path d="M 20,40 C 80,20 120,120 180,80 C 240,40 260,160 280,180" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.15" />
              <circle cx="120" cy="110" r="30" fill="white" opacity="0.08" />
              <circle cx="180" cy="70" r="20" fill="white" opacity="0.05" />
            </>
          ),
        };
      default:
        return {
          from: '#6366f1',
          to: '#a855f7',
          pattern: (
            <>
              <circle cx="20%" cy="30%" r="50" fill="white" opacity="0.06" />
              <circle cx="80%" cy="70%" r="70" fill="white" opacity="0.06" />
            </>
          ),
        };
    }
  };

  const { from, to, pattern } = getGradientForCategory(category);

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 300 200"
      preserveAspectRatio="none"
      style={{ display: 'block', background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)` }}
      className="event-image"
    >
      <defs>
        <linearGradient id={`grad-${category}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      {pattern}
      <text
        x="50%"
        y="55%"
        textAnchor="middle"
        fill="white"
        opacity="0.18"
        fontSize="24"
        fontWeight="800"
        letterSpacing="2"
        style={{ textTransform: 'uppercase', pointerEvents: 'none' }}
      >
        {category || 'Event'}
      </text>
    </svg>
  );
};

export default EventImage;
