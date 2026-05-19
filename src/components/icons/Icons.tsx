import React, { FC, ReactNode } from "react";

interface IconProps {
  readonly className?: string;
  readonly size?: number;
}

const Stroke: FC<IconProps & { readonly children: ReactNode; readonly strokeWidth?: number }> = ({
  className,
  size = 22,
  strokeWidth = 1.9,
  children,
}) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const Logo: FC<{ readonly className?: string }> = ({ className }) => (
  <span className={`iu-mark${className ? ` ${className}` : ""}`} aria-hidden="true">
    <svg viewBox="0 0 40 40" fill="#fff">
      <circle cx="16.5" cy="14" r="6" />
      <path d="M5 31.5c0-6.3 5.2-10 11.5-10s11.5 3.7 11.5 10z" />
      <rect x="24.6" y="23.4" width="10.4" height="3.7" rx="1.85" />
    </svg>
  </span>
);

export const SearchIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </Stroke>
);

export const SettingsIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <line x1="4" y1="21" x2="4" y2="14" />
    <line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" />
    <line x1="20" y1="12" x2="20" y2="3" />
    <line x1="1" y1="14" x2="7" y2="14" />
    <line x1="9" y1="8" x2="15" y2="8" />
    <line x1="17" y1="16" x2="23" y2="16" />
  </Stroke>
);

export const CloseIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Stroke>
);

export const ChevronLeftIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <polyline points="15 18 9 12 15 6" />
  </Stroke>
);

export const ChevronRightIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <polyline points="9 18 15 12 9 6" />
  </Stroke>
);

export const StarIcon: FC<IconProps & { readonly filled?: boolean }> = ({
  className,
  size = 22,
  filled = false,
}) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polygon points="12 2.5 14.95 8.45 21.5 9.4 16.75 14 17.9 20.55 12 17.45 6.1 20.55 7.25 14 2.5 9.4 9.05 8.45 12 2.5" />
  </svg>
);

export const CheckIcon: FC<IconProps> = (p) => (
  <Stroke strokeWidth={2.4} {...p}>
    <polyline points="20 6 9 17 4 12" />
  </Stroke>
);

export const CrossIcon: FC<IconProps> = (p) => (
  <Stroke strokeWidth={2.4} {...p}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Stroke>
);

export const DownloadIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </Stroke>
);

export const UploadIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </Stroke>
);

export const CopyIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <rect x="9" y="9" width="13" height="13" rx="2.5" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </Stroke>
);

export const TrashIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </Stroke>
);

export const LockIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <rect x="3" y="11" width="18" height="11" rx="2.5" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </Stroke>
);

export const FilterIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <line x1="4" y1="6" x2="20" y2="6" />
    <line x1="7" y1="12" x2="17" y2="12" />
    <line x1="10" y1="18" x2="14" y2="18" />
  </Stroke>
);

export const PauseIcon: FC<IconProps> = ({ className, size = 22 }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="6" y="5" width="4" height="14" rx="1.4" />
    <rect x="14" y="5" width="4" height="14" rx="1.4" />
  </svg>
);

export const PlayIcon: FC<IconProps> = ({ className, size = 22 }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7 4.5v15a1 1 0 0 0 1.52.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" />
  </svg>
);

export const SparkleIcon: FC<IconProps> = (p) => (
  <Stroke {...p}>
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
    <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />
  </Stroke>
);
