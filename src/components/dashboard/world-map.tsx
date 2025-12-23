'use client';

import { syllabus } from '@/lib/syllabus';
import Link from 'next/link';

export default function WorldMap() {
  const kingdoms = syllabus.map((chapter, index) => {
    const angle = (index / syllabus.length) * 2 * Math.PI;
    // Adjust radius and center for a better layout in a rectangular viewbox
    const radiusX = 45;
    const radiusY = 25;
    const cx = 50 + radiusX * Math.cos(angle);
    const cy = 50 + radiusY * Math.sin(angle);
    return { ...chapter, cx, cy };
  });

  return (
    <div className="relative w-full aspect-[2/1]">
      <svg viewBox="0 0 100 75" className="w-full h-full">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Connection lines */}
        {kingdoms.map((kingdom, index) => {
          const nextKingdom = kingdoms[(index + 1) % kingdoms.length];
          return (
            <line
              key={`line-${kingdom.id}`}
              x1={kingdom.cx}
              y1={kingdom.cy}
              x2={nextKingdom.cx}
              y2={nextKingdom.cy}
              className="stroke-primary/20"
              strokeWidth="0.2"
            />
          );
        })}
        
        {/* Kingdoms */}
        {kingdoms.map((kingdom, index) => (
          <Link
            key={kingdom.id}
            href={`/chapters/${kingdom.id}/lessons/${kingdom.lessons[0].id}`}
            passHref
          >
            <g
              className="cursor-pointer group transition-transform duration-300 hover:scale-110"
              transform={`translate(${kingdom.cx}, ${kingdom.cy})`}
            >
              <circle
                r="3"
                className="fill-primary/70 stroke-primary group-hover:fill-primary animate-pulsate"
                strokeWidth="0.3"
                style={{ animationDelay: `${index * 250}ms` }}
              />
              <text
                className="font-code text-[2px] fill-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                textAnchor="middle"
                dy="5.5"
              >
                {`Ch. ${kingdom.id}`}
              </text>
            </g>
          </Link>
        ))}
      </svg>
    </div>
  );
}
