import React from 'react';
import {
  FINGER_INFO,
  findKeyForChar,
  formatKeyDisplay,
  KEYBOARD_LAYOUTS,
} from '../data/keyboardLayouts';
import type { KeyboardLayoutId, KeyDef } from '../types';
import { PixelHandsDiagram } from './PixelIcons';

interface VirtualKeyboardProps {
  layout: KeyboardLayoutId;
  nextChar: string | null;
  pressedCode: string | null;
  lastErrorCode: string | null;
  showFingerColors?: boolean;
  compact?: boolean;
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  layout,
  nextChar,
  pressedCode,
  lastErrorCode,
  showFingerColors = true,
  compact = false,
}) => {
  const layoutConfig = KEYBOARD_LAYOUTS[layout];
  const targetMatch = nextChar ? findKeyForChar(layout, nextChar) : null;

  const activeFingers: string[] = [];
  if (targetMatch) {
    activeFingers.push(targetMatch.key.finger);
    if (targetMatch.needsShift && targetMatch.shiftSide) {
      activeFingers.push(targetMatch.shiftSide === 'shift-left' ? 'L_PINKY' : 'R_PINKY');
    }
  }

  const renderKey = (k: KeyDef) => {
    const isTargetKey = targetMatch?.key.id === k.id;
    const isTargetShift =
      Boolean(targetMatch?.needsShift) &&
      targetMatch?.shiftSide !== null &&
      k.modifierType === targetMatch?.shiftSide;
    const isPressed = pressedCode === k.code;
    const isErrorFlash = lastErrorCode === k.code;
    const fingerMeta = FINGER_INFO[k.finger];

    let bgClass = k.isModifier ? 'bg-[#21201C] text-[#9C978C]' : 'bg-[#2B2924] text-[#E8E4DC]';
    let borderStyle = 'border-[#3E3D37]';

    if (isErrorFlash) {
      bgClass = 'bg-[#D9534F] text-[#1C1B18]';
      borderStyle = 'border-[#F08683]';
    } else if (isTargetKey) {
      bgClass = 'bg-[#D97757] text-[#1C1B18]';
      borderStyle = 'border-[#F5B098]';
    } else if (isTargetShift) {
      bgClass = 'bg-[#6E9EC9] text-[#151412]';
      borderStyle = 'border-[#A2CBEF]';
    } else if (isPressed) {
      bgClass = 'bg-[#6B9E5E] text-[#151412]';
      borderStyle = 'border-[#96C78A]';
    }

    const showShiftCorner =
      !k.isModifier &&
      k.shiftLabel &&
      k.shiftLabel.toLowerCase() !== k.label.toLowerCase();

    return (
      <div
        key={k.id}
        style={{ flexGrow: k.width ?? 1, flexBasis: 0 }}
        className={`pixel-keycap relative flex flex-col items-center justify-center select-none ${
          compact ? 'h-8 text-xs' : 'h-9 sm:h-10 text-xs sm:text-sm'
        } ${bgClass} ${borderStyle} ${isPressed ? 'pixel-keycap-pressed' : ''}`}
      >
        {/* Shifted secondary character in top-right corner */}
        {showShiftCorner && (
          <span
            className={`absolute top-0.5 right-1 font-mono leading-none ${
              compact ? 'text-[9px]' : 'text-[10px]'
            } ${
              isTargetKey || isErrorFlash || isPressed
                ? 'text-[#1C1B18]/80 font-bold'
                : 'text-[#9C978C]'
            }`}
          >
            {k.shiftLabel}
          </span>
        )}

        {/* Primary label */}
        <span
          className={`leading-none ${
            k.isModifier
              ? 'font-pixel text-[9px] sm:text-[10px] tracking-wider'
              : 'font-mono font-semibold text-xs sm:text-sm'
          }`}
        >
          {k.isModifier ? k.label : k.label.toUpperCase()}
        </span>

        {/* Physical tactile bump bar on F and J */}
        {k.isHomeBump && (
          <span
            aria-label="Home row tactile bump"
            className={`absolute bottom-1 w-3.5 h-[3px] ${
              isTargetKey || isErrorFlash || isPressed ? 'bg-[#1C1B18]' : 'bg-[#E0B15A]'
            }`}
          />
        )}

        {/* Finger zone color strip along bottom edge */}
        {showFingerColors && !isTargetKey && !isTargetShift && !isErrorFlash && !isPressed && (
          <span
            className="absolute bottom-0 left-0 right-0 h-[3px] opacity-75"
            style={{ backgroundColor: fingerMeta.color }}
          />
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Finger & Next-Key Instruction Strip */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2.5 pixel-card-flat px-3 py-1.5 bg-[#201F1B]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-pixel text-[11px] uppercase tracking-wider text-[#9C978C]">
              Next Key
            </span>
            <span className="inline-flex min-w-8 h-7 px-2 items-center justify-center bg-[#D97757] text-[#1C1B18] border-2 border-[#F5B098] font-mono font-bold text-sm">
              {nextChar ? formatKeyDisplay(nextChar) : 'DONE'}
            </span>
          </div>

          {targetMatch && (
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <span className="text-[#545249]">|</span>
              <span
                className="inline-block w-2.5 h-2.5 border border-[#1C1B18]"
                style={{ backgroundColor: FINGER_INFO[targetMatch.key.finger].color }}
              />
              <span className="font-pixel text-xs text-[#E8E4DC]">
                {FINGER_INFO[targetMatch.key.finger].name}
              </span>
              {targetMatch.needsShift && targetMatch.shiftSide && (
                <span className="px-1.5 py-0.5 bg-[#6E9EC9]/20 border border-[#6E9EC9] text-[#8EC0EB] font-pixel text-[10px]">
                  + {targetMatch.shiftSide === 'shift-left' ? 'LEFT SHIFT' : 'RIGHT SHIFT'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Compact Pixel Hands Visualizer */}
        <div className="flex items-center gap-3">
          <PixelHandsDiagram activeFingers={activeFingers} compact />
          <span className="hidden md:inline-block px-2 py-0.5 bg-[#262521] border border-[#3E3D37] font-pixel text-[10px] text-[#9C978C]">
            {layoutConfig.shortName}
          </span>
        </div>
      </div>

      {/* Flat Pixel Keyboard Frame */}
      <div className="pixel-card p-2 sm:p-2.5 bg-[#191815]">
        <div className="flex flex-col gap-1">
          {layoutConfig.rows.map((row, rowIndex) => (
            <div
              key={`${layout}-row-${rowIndex}`}
              className={`flex gap-1 ${rowIndex === 4 ? 'justify-center px-10 sm:px-24' : ''}`}
            >
              {row.map(renderKey)}
            </div>
          ))}
        </div>

        {/* Subtle Home Row Bump Legend */}
        {!compact && (
          <div className="mt-2 pt-1.5 border-t border-[#2E2D28] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9C978C]">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-3 h-[3px] bg-[#E0B15A]" />
                <span>Tactile bumps on F &amp; J</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 bg-[#D97757]" />
                <span>Next key</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 bg-[#6E9EC9]" />
                <span>Hold Shift</span>
              </span>
            </div>
            {showFingerColors && (
              <div className="hidden sm:flex items-center gap-2.5 font-mono text-[10px]">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 bg-[#D97757]" /> Pinky
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 bg-[#E0B15A]" /> Ring
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 bg-[#6B9E5E]" /> Middle
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 bg-[#6E9EC9]" /> Index
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
