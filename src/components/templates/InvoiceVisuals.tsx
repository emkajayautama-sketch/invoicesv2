import React from 'react';
import { LogoPresetId, MeteraiOption, StampShape } from '../../types/invoice';

export const CompanyLogoMark: React.FC<{
  preset: LogoPresetId;
  customUrl?: string;
  size?: number;
}> = ({ preset, customUrl, size = 56 }) => {
  if (preset === 'none') return null;

  if (preset === 'custom' && customUrl) {
    return (
      <img
        src={customUrl}
        alt="Logo Perusahaan"
        referrerPolicy="no-referrer"
        style={{ width: size, height: size }}
        className="object-contain shrink-0"
      />
    );
  }

  if (preset === 'red-hex-g') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        aria-label="Logo Geometris Merah"
        className="shrink-0"
      >
        <polygon points="40,6 70,23 70,57 40,74 10,57 10,23" fill="#dc2626" />
        <polygon points="40,18 59,29 59,51 40,62 21,51 21,29" fill="#ffffff" />
        <rect x="40" y="34" width="24" height="12" fill="#dc2626" />
        <rect x="52" y="23" width="18" height="11" fill="#111827" />
        <rect x="52" y="46" width="18" height="11" fill="#111827" />
      </svg>
    );
  }

  if (preset === 'blue-shield') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        aria-label="Logo Perisai"
        className="shrink-0"
      >
        <circle cx="40" cy="40" r="36" fill="#9ca3af" />
        <polygon points="40,12 64,26 64,54 40,68 16,54 16,26" fill="#1e3a8a" />
        <polygon points="40,19 57,29 57,51 40,61 23,51 23,29" fill="#e5e7eb" />
        <rect x="29" y="34" width="6" height="18" fill="#dc2626" />
        <rect x="37" y="26" width="6" height="26" fill="#dc2626" />
        <rect x="45" y="34" width="6" height="18" fill="#dc2626" />
      </svg>
    );
  }

  if (preset === 'sri-crest') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-label="Logo SRI"
        className="shrink-0"
      >
        <rect x="2" y="2" width="60" height="60" fill="#eab308" stroke="#111827" strokeWidth="2.5" />
        <rect x="2" y="47" width="60" height="15" fill="#111827" />
        <path
          d="M32 10C25 10 21 15 21 20C21 27 32 25 32 32C32 36 28 38 23 37"
          stroke="#111827"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="24" cy="41" r="4.5" stroke="#111827" strokeWidth="2.5" />
        <circle cx="40" cy="41" r="4.5" stroke="#111827" strokeWidth="2.5" />
        <text
          x="32"
          y="58"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
          letterSpacing="3"
        >
          SRI
        </text>
      </svg>
    );
  }

  // usp-blue
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-label="Logo USP"
      className="shrink-0"
    >
      <circle cx="40" cy="40" r="34" stroke="#1d4ed8" strokeWidth="4" fill="#eff6ff" />
      <text
        x="40"
        y="46"
        textAnchor="middle"
        fill="#1d4ed8"
        fontSize="22"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        USP
      </text>
    </svg>
  );
};

export const StampOverlay: React.FC<{
  shape: StampShape;
  topText: string;
  bottomText: string;
}> = ({ shape, topText, bottomText }) => {
  if (shape === 'none') return null;

  if (shape === 'rect-blue') {
    return (
      <div
        className="pointer-events-none select-none border-2 border-blue-600/75 text-blue-600/80 px-3 py-1.5 text-center leading-tight uppercase tracking-wider bg-blue-50/10"
        style={{ transform: 'rotate(-2deg)' }}
      >
        <div className="border border-blue-600/60 px-2 py-1">
          <div className="text-[11px] font-bold tracking-widest whitespace-nowrap">
            {topText || 'PERUSAHAAN'}
          </div>
          {bottomText && (
            <div className="text-[10px] font-semibold tracking-[0.2em] mt-0.5 whitespace-nowrap">
              {bottomText}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (shape === 'oval-blue' || shape === 'oval-purple') {
    const strokeColor = shape === 'oval-purple' ? '#5b5fc7' : '#2563eb';
    return (
      <svg
        width="148"
        height="76"
        viewBox="0 0 148 76"
        className="pointer-events-none select-none opacity-80"
        style={{ transform: 'rotate(-8deg)' }}
        aria-label="Stempel Oval Perusahaan"
      >
        <ellipse
          cx="74"
          cy="38"
          rx="69"
          ry="31"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.5"
        />
        <ellipse
          cx="74"
          cy="38"
          rx="63"
          ry="25"
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <line x1="16" y1="31" x2="132" y2="31" stroke={strokeColor} strokeWidth="1" />
        <line x1="16" y1="45" x2="132" y2="45" stroke={strokeColor} strokeWidth="1" />
        <text
          x="74"
          y="25"
          textAnchor="middle"
          fill={strokeColor}
          fontSize="10"
          fontWeight="700"
          letterSpacing="1"
        >
          {(topText || 'PERUSAHAAN').slice(0, 18)}
        </text>
        <text
          x="74"
          y="41"
          textAnchor="middle"
          fill={strokeColor}
          fontSize="9"
          fontWeight="700"
          letterSpacing="2"
        >
          ORIGINAL
        </text>
        <text
          x="74"
          y="58"
          textAnchor="middle"
          fill={strokeColor}
          fontSize="9.5"
          fontWeight="700"
          letterSpacing="1.5"
        >
          {(bottomText || 'INDONESIA').slice(0, 18)}
        </text>
      </svg>
    );
  }

  // circle-red
  return (
    <svg
      width="92"
      height="92"
      viewBox="0 0 92 92"
      className="pointer-events-none select-none opacity-80"
      style={{ transform: 'rotate(-10deg)' }}
      aria-label="Stempel Bulat Merah"
    >
      <circle cx="46" cy="46" r="42" fill="none" stroke="#dc2626" strokeWidth="2.5" />
      <circle cx="46" cy="46" r="35" fill="none" stroke="#dc2626" strokeWidth="1" />
      <text
        x="46"
        y="36"
        textAnchor="middle"
        fill="#dc2626"
        fontSize="8.5"
        fontWeight="700"
      >
        {(topText || 'LUNAS').slice(0, 14)}
      </text>
      <line x1="14" y1="46" x2="78" y2="46" stroke="#dc2626" strokeWidth="1" />
      <text
        x="46"
        y="60"
        textAnchor="middle"
        fill="#dc2626"
        fontSize="8.5"
        fontWeight="700"
      >
        {(bottomText || 'TERVERIFIKASI').slice(0, 14)}
      </text>
    </svg>
  );
};

export const MeteraiBadge: React.FC<{
  value: MeteraiOption;
  serial: string;
}> = ({ value, serial }) => {
  if (value === 'none') return null;
  const is10k = value === '10000';

  return (
    <div
      className="pointer-events-none select-none inline-flex flex-col justify-between px-2 py-1.5 border border-dashed rounded-xs shadow-xs"
      style={{
        width: 112,
        height: 66,
        background: is10k
          ? 'linear-gradient(135deg, #fce7f3 0%, #fed7aa 55%, #fbcfe8 100%)'
          : 'linear-gradient(135deg, #ecfccb 0%, #d9f99d 60%, #e0f2fe 100%)',
        borderColor: is10k ? '#be185d' : '#4d7c0f',
      }}
    >
      <div className="flex items-start justify-between gap-1">
        <div className="flex flex-col">
          <span
            className="text-[6px] font-bold uppercase tracking-tight leading-none"
            style={{ color: is10k ? '#831843' : '#365314' }}
          >
            {is10k ? 'SEPULUH RIBU RUPIAH' : 'ENAM RIBU RUPIAH'}
          </span>
          <span
            className="text-[15px] font-extrabold leading-none mt-0.5 font-mono-tabular"
            style={{ color: is10k ? '#831843' : '#365314' }}
          >
            {value}
          </span>
        </div>
        <div className="text-right">
          <div
            className="w-5 h-5 rounded-full border flex items-center justify-center text-[7px] font-bold ml-auto"
            style={{
              borderColor: is10k ? '#9d174d' : '#3f6212',
              color: is10k ? '#9d174d' : '#3f6212',
            }}
          >
            RI
          </div>
        </div>
      </div>

      <div className="flex items-end justify-between">
        <span
          className="text-[6.5px] font-mono-tabular tracking-tight"
          style={{ color: '#1f2937' }}
        >
          {serial || '665DEAJX000645865'}
        </span>
        <div className="text-right leading-none">
          <div
            className="text-[7px] font-bold tracking-wider"
            style={{ color: is10k ? '#9d174d' : '#3f6212' }}
          >
            METERAI
          </div>
          <div
            className="text-[6.5px] font-bold tracking-wider"
            style={{ color: is10k ? '#9d174d' : '#3f6212' }}
          >
            TEMPEL
          </div>
        </div>
      </div>
    </div>
  );
};
