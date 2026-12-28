import React from 'react';

interface KeyCraftLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Clean static retro-pixel KEYCRAFT wordmark — no blinking animation and no separate icon in front.
 */
export const KeyCraftLogo: React.FC<KeyCraftLogoProps> = ({
  size = 'md',
  className = '',
}) => {
  const sizeClass =
    size === 'sm'
      ? 'text-sm sm:text-base'
      : size === 'lg'
        ? 'text-xl sm:text-2xl'
        : 'text-base sm:text-lg';

  return (
    <span
      className={`inline-flex flex-col items-start leading-none select-none ${className}`}
      aria-label="KeyCraft"
    >
      <span className={`font-pixel font-bold tracking-[0.06em] ${sizeClass} inline-flex items-baseline`}>
        <span className="text-[#E8E4DC]">KEY</span>
        <span className="text-[#D97757]">CRAFT</span>
        <span
          aria-hidden="true"
          className="ml-1 inline-block w-[0.4em] h-[0.7em] bg-[#E0B15A] align-baseline translate-y-[0.06em]"
        />
      </span>
      <span className="mt-[3px] flex w-full gap-[2px]" aria-hidden="true">
        <span className="h-[2px] flex-1 bg-[#E8E4DC]/35" />
        <span className="h-[2px] w-4 bg-[#D97757]" />
      </span>
    </span>
  );
};
