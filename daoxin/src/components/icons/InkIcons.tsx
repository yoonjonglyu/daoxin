import React from 'react';

export interface InkIconProps {
  size?: number;
  className?: string;
}

const baseProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  'aria-hidden': true,
});

/** 태극 / 정진 */
export const TaijiIcon: React.FC<InkIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3a4.5 4.5 0 0 1 0 9 4.5 4.5 0 0 0 0 9" />
    <circle cx="12" cy="7.5" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="12" cy="16.5" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

/** 두루마리 / 경지 */
export const ScrollIcon: React.FC<InkIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7" />
    <rect x="4" y="4" width="3" height="16" rx="1.5" />
    <path d="M10 9h6" />
    <path d="M10 13h6" />
    <path d="M10 17h4" />
  </svg>
);

/** 수행 검 */
export const SwordIcon: React.FC<InkIconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M19.5 4.5l-9.5 9.5" />
    <path d="M19.5 4.5l-2.5 5.5-4.5 2.5" />
    <path d="M19.5 4.5l-5.5 2.5-2.5 4.5" />
    <path d="M8 12l4 4" />
    <path d="M9.5 14.5l-4.5 4.5" />
    <circle cx="4.5" cy="19.5" r="1" />
  </svg>
);

/** 영석 */
export const SpiritStoneIcon: React.FC<InkIconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <polygon points="12 2.5 19.5 8.5 16 21 8 21 4.5 8.5" />
    <path d="M4.5 8.5h15" />
    <path d="M12 2.5l-2.5 6 2.5 12.5 2.5-12.5z" />
  </svg>
);

/** 공법 서책 */
export const BookIcon: React.FC<InkIconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v16H7a2.5 2.5 0 0 0-2.5 2.5z" />
    <path d="M4.5 5.5v16" />
    <path d="M7 19h12.5" />
    <path d="M9.5 7.5h6" />
    <path d="M9.5 11h4.5" />
  </svg>
);

/** 만물각 누각 */
export const PavilionIcon: React.FC<InkIconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 9c3.5 0 6-2 9-4.5 3 2.5 5.5 4.5 9 4.5" />
    <path d="M5.5 9v9.5" />
    <path d="M12 9v9.5" />
    <path d="M18.5 9v9.5" />
    <path d="M3.5 18.5h17" />
    <path d="M2.5 21h19" />
  </svg>
);

/** 설정 */
export const GearIcon: React.FC<InkIconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
    <circle cx="12" cy="12" r="6.8" strokeDasharray="3 2.2" />
  </svg>
);

/** 향 / 화두 */
export const IncenseIcon: React.FC<InkIconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 11v6" />
    <path d="M7 17h10l-1.5 3.5h-7z" />
    <path d="M12 8.5c-1.2-1.5 1.2-3 0-4.5" />
    <path d="M15 7c-.8-1 .8-2 0-3" />
  </svg>
);

/** 붓 / 수행록 */
export const BrushIcon: React.FC<InkIconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M18.5 3.5l2 2-9.5 9.5-3 1 1-3z" />
    <path d="M6.5 17.5c-1.5.5-2 2-2.5 3 1.5 0 3-.5 3.5-2" />
    <path d="M4 21h16" />
  </svg>
);

/** 조식 / 호흡 동심원 */
export const BreathIcon: React.FC<InkIconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
  </svg>
);

/** 빈 일정 */
export const CalendarInkIcon: React.FC<InkIconProps> = ({ size = 28, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M8 3v4M16 3v4M3.5 10h17" />
    <circle cx="12" cy="15" r="1.5" />
  </svg>
);
