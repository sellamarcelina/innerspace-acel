import React, { useState } from 'react';
import { CakeSlice } from 'lucide-react';

interface StudioImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  fallbackTitle?: string;
}

export const StudioImage: React.FC<StudioImageProps> = ({
  src,
  alt,
  className = '',
  aspectClassName = '',
  fallbackTitle,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#dce8b8]/70 via-[#f6f0e8] to-[#f3a2c4]/40 text-[#59604d] p-6 text-center select-none ${aspectClassName} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-2xl bg-[#f6f0e8] border border-[#22261c]/10 flex items-center justify-center mb-3 text-[#5e8a17]">
          <CakeSlice className="w-6 h-6" />
        </div>
        <span className="font-serif text-base font-semibold text-[#22261c]">
          {fallbackTitle || alt}
        </span>
        <span className="text-xs text-[#59604d] mt-1">INNERSPACE Studio</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover ${aspectClassName} ${className}`}
    />
  );
};
