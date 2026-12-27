import type { FingerId, KeyboardLayoutConfig, KeyboardLayoutId, KeyDef } from '../types';

export const FINGER_INFO: Record<
  FingerId,
  { name: string; shortName: string; hand: 'left' | 'right' | 'both'; color: string; border: string }
> = {
  L_PINKY: {
    name: 'Left Pinky',
    shortName: 'L Pinky',
    hand: 'left',
    color: '#D97757',
    border: '#B0573B',
  },
  L_RING: {
    name: 'Left Ring',
    shortName: 'L Ring',
    hand: 'left',
    color: '#E0B15A',
    border: '#A87F32',
  },
  L_MIDDLE: {
    name: 'Left Middle',
    shortName: 'L Mid',
    hand: 'left',
    color: '#6B9E5E',
    border: '#49733E',
  },
  L_INDEX: {
    name: 'Left Index',
    shortName: 'L Index',
    hand: 'left',
    color: '#6E9EC9',
    border: '#49749C',
  },
  THUMB: {
    name: 'Either Thumb',
    shortName: 'Thumb',
    hand: 'both',
    color: '#C28A7A',
    border: '#8F6052',
  },
  R_INDEX: {
    name: 'Right Index',
    shortName: 'R Index',
    hand: 'right',
    color: '#6E9EC9',
    border: '#49749C',
  },
  R_MIDDLE: {
    name: 'Right Middle',
    shortName: 'R Mid',
    hand: 'right',
    color: '#6B9E5E',
    border: '#49733E',
  },
  R_RING: {
    name: 'Right Ring',
    shortName: 'R Ring',
    hand: 'right',
    color: '#E0B15A',
    border: '#A87F32',
  },
  R_PINKY: {
    name: 'Right Pinky',
    shortName: 'R Pinky',
    hand: 'right',
    color: '#D97757',
    border: '#B0573B',
  },
};

export const KEYBOARD_LAYOUTS: Record<KeyboardLayoutId, KeyboardLayoutConfig> = {
  CH: {
    id: 'CH',
    name: 'QWERTZ (Swiss / CH)',
    shortName: 'CH QWERTZ',
    subtitle: 'Swiss standard with é/ö, à/ä, è/ü, and ç',
    specialKeysPreview: ['é/ö', 'à/ä', 'è/ü', 'ç', 'Z↔Y'],
    homeRowKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', 'ö'],
    rows: [
      [
        { id: 'ch-sec', label: '§', shiftLabel: '°', code: 'Backquote', finger: 'L_PINKY' },
        { id: 'ch-1', label: '1', shiftLabel: '+', code: 'Digit1', finger: 'L_PINKY' },
        { id: 'ch-2', label: '2', shiftLabel: '"', code: 'Digit2', finger: 'L_RING' },
        { id: 'ch-3', label: '3', shiftLabel: '*', code: 'Digit3', finger: 'L_MIDDLE' },
        { id: 'ch-4', label: '4', shiftLabel: 'ç', code: 'Digit4', finger: 'L_INDEX' },
        { id: 'ch-5', label: '5', shiftLabel: '%', code: 'Digit5', finger: 'L_INDEX' },
        { id: 'ch-6', label: '6', shiftLabel: '&', code: 'Digit6', finger: 'R_INDEX' },
        { id: 'ch-7', label: '7', shiftLabel: '/', code: 'Digit7', finger: 'R_INDEX' },
        { id: 'ch-8', label: '8', shiftLabel: '(', code: 'Digit8', finger: 'R_MIDDLE' },
        { id: 'ch-9', label: '9', shiftLabel: ')', code: 'Digit9', finger: 'R_RING' },
        { id: 'ch-0', label: '0', shiftLabel: '=', code: 'Digit0', finger: 'R_PINKY' },
        { id: 'ch-apo', label: "'", shiftLabel: '?', code: 'Minus', finger: 'R_PINKY' },
        { id: 'ch-car', label: '^', shiftLabel: '`', code: 'Equal', finger: 'R_PINKY' },
        { id: 'ch-bs', label: '⌫', code: 'Backspace', finger: 'R_PINKY', width: 1.8, isModifier: true, modifierType: 'backspace' },
      ],
      [
        { id: 'ch-tab', label: 'TAB', code: 'Tab', finger: 'L_PINKY', width: 1.4, isModifier: true, modifierType: 'tab' },
        { id: 'ch-q', label: 'q', shiftLabel: 'Q', code: 'KeyQ', finger: 'L_PINKY' },
        { id: 'ch-w', label: 'w', shiftLabel: 'W', code: 'KeyW', finger: 'L_RING' },
        { id: 'ch-e', label: 'e', shiftLabel: 'E', code: 'KeyE', finger: 'L_MIDDLE' },
        { id: 'ch-r', label: 'r', shiftLabel: 'R', code: 'KeyR', finger: 'L_INDEX' },
        { id: 'ch-t', label: 't', shiftLabel: 'T', code: 'KeyT', finger: 'L_INDEX' },
        { id: 'ch-z', label: 'z', shiftLabel: 'Z', code: 'KeyY', finger: 'R_INDEX' },
        { id: 'ch-u', label: 'u', shiftLabel: 'U', code: 'KeyU', finger: 'R_INDEX' },
        { id: 'ch-i', label: 'i', shiftLabel: 'I', code: 'KeyI', finger: 'R_MIDDLE' },
        { id: 'ch-o', label: 'o', shiftLabel: 'O', code: 'KeyO', finger: 'R_RING' },
        { id: 'ch-p', label: 'p', shiftLabel: 'P', code: 'KeyP', finger: 'R_PINKY' },
        { id: 'ch-ue', label: 'ü', shiftLabel: 'è', code: 'BracketLeft', finger: 'R_PINKY' },
        { id: 'ch-uml', label: '¨', shiftLabel: '!', code: 'BracketRight', finger: 'R_PINKY' },
        { id: 'ch-ent', label: '↵', code: 'Enter', finger: 'R_PINKY', width: 1.4, isModifier: true, modifierType: 'enter' },
      ],
      [
        { id: 'ch-caps', label: 'CAPS', code: 'CapsLock', finger: 'L_PINKY', width: 1.7, isModifier: true, modifierType: 'caps' },
        { id: 'ch-a', label: 'a', shiftLabel: 'A', code: 'KeyA', finger: 'L_PINKY' },
        { id: 'ch-s', label: 's', shiftLabel: 'S', code: 'KeyS', finger: 'L_RING' },
        { id: 'ch-d', label: 'd', shiftLabel: 'D', code: 'KeyD', finger: 'L_MIDDLE' },
        { id: 'ch-f', label: 'f', shiftLabel: 'F', code: 'KeyF', finger: 'L_INDEX', isHomeBump: true },
        { id: 'ch-g', label: 'g', shiftLabel: 'G', code: 'KeyG', finger: 'L_INDEX' },
        { id: 'ch-h', label: 'h', shiftLabel: 'H', code: 'KeyH', finger: 'R_INDEX' },
        { id: 'ch-j', label: 'j', shiftLabel: 'J', code: 'KeyJ', finger: 'R_INDEX', isHomeBump: true },
        { id: 'ch-k', label: 'k', shiftLabel: 'K', code: 'KeyK', finger: 'R_MIDDLE' },
        { id: 'ch-l', label: 'l', shiftLabel: 'L', code: 'KeyL', finger: 'R_RING' },
        { id: 'ch-oe', label: 'ö', shiftLabel: 'é', code: 'Semicolon', finger: 'R_PINKY' },
        { id: 'ch-ae', label: 'ä', shiftLabel: 'à', code: 'Quote', finger: 'R_PINKY' },
        { id: 'ch-dol', label: '$', shiftLabel: '£', code: 'Backslash', finger: 'R_PINKY' },
      ],
      [
        { id: 'ch-lsh', label: 'SHIFT', code: 'ShiftLeft', finger: 'L_PINKY', width: 1.35, isModifier: true, modifierType: 'shift-left' },
        { id: 'ch-lt', label: '<', shiftLabel: '>', code: 'IntlBackslash', finger: 'L_PINKY' },
        { id: 'ch-y', label: 'y', shiftLabel: 'Y', code: 'KeyZ', finger: 'L_PINKY' },
        { id: 'ch-x', label: 'x', shiftLabel: 'X', code: 'KeyX', finger: 'L_RING' },
        { id: 'ch-c', label: 'c', shiftLabel: 'C', code: 'KeyC', finger: 'L_MIDDLE' },
        { id: 'ch-v', label: 'v', shiftLabel: 'V', code: 'KeyV', finger: 'L_INDEX' },
        { id: 'ch-b', label: 'b', shiftLabel: 'B', code: 'KeyB', finger: 'L_INDEX' },
        { id: 'ch-n', label: 'n', shiftLabel: 'N', code: 'KeyN', finger: 'R_INDEX' },
        { id: 'ch-m', label: 'm', shiftLabel: 'M', code: 'KeyM', finger: 'R_INDEX' },
        { id: 'ch-com', label: ',', shiftLabel: ';', code: 'Comma', finger: 'R_MIDDLE' },
        { id: 'ch-dot', label: '.', shiftLabel: ':', code: 'Period', finger: 'R_RING' },
        { id: 'ch-min', label: '-', shiftLabel: '_', code: 'Slash', finger: 'R_PINKY' },
        { id: 'ch-rsh', label: 'SHIFT', code: 'ShiftRight', finger: 'R_PINKY', width: 2.35, isModifier: true, modifierType: 'shift-right' },
      ],
      [
        { id: 'ch-space', label: 'SPACE', code: 'Space', finger: 'THUMB', width: 6.5, isModifier: true, modifierType: 'space' },
      ],
    ],
  },

  DE: {
    id: 'DE',
    name: 'QWERTZ (German / DE)',
    shortName: 'DE QWERTZ',
    subtitle: 'German standard with ö, ä, ü, and ß',
    specialKeysPreview: ['ö', 'ä', 'ü', 'ß', 'Z↔Y'],
    homeRowKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', 'ö'],
    rows: [
      [
        { id: 'de-car', label: '^', shiftLabel: '°', code: 'Backquote', finger: 'L_PINKY' },
        { id: 'de-1', label: '1', shiftLabel: '!', code: 'Digit1', finger: 'L_PINKY' },
        { id: 'de-2', label: '2', shiftLabel: '"', code: 'Digit2', finger: 'L_RING' },
        { id: 'de-3', label: '3', shiftLabel: '§', code: 'Digit3', finger: 'L_MIDDLE' },
        { id: 'de-4', label: '4', shiftLabel: '$', code: 'Digit4', finger: 'L_INDEX' },
        { id: 'de-5', label: '5', shiftLabel: '%', code: 'Digit5', finger: 'L_INDEX' },
        { id: 'de-6', label: '6', shiftLabel: '&', code: 'Digit6', finger: 'R_INDEX' },
        { id: 'de-7', label: '7', shiftLabel: '/', code: 'Digit7', finger: 'R_INDEX' },
        { id: 'de-8', label: '8', shiftLabel: '(', code: 'Digit8', finger: 'R_MIDDLE' },
        { id: 'de-9', label: '9', shiftLabel: ')', code: 'Digit9', finger: 'R_RING' },
        { id: 'de-0', label: '0', shiftLabel: '=', code: 'Digit0', finger: 'R_PINKY' },
        { id: 'de-ss', label: 'ß', shiftLabel: '?', code: 'Minus', finger: 'R_PINKY' },
        { id: 'de-acu', label: '´', shiftLabel: '`', code: 'Equal', finger: 'R_PINKY' },
        { id: 'de-bs', label: '⌫', code: 'Backspace', finger: 'R_PINKY', width: 1.8, isModifier: true, modifierType: 'backspace' },
      ],
      [
        { id: 'de-tab', label: 'TAB', code: 'Tab', finger: 'L_PINKY', width: 1.4, isModifier: true, modifierType: 'tab' },
        { id: 'de-q', label: 'q', shiftLabel: 'Q', code: 'KeyQ', finger: 'L_PINKY' },
        { id: 'de-w', label: 'w', shiftLabel: 'W', code: 'KeyW', finger: 'L_RING' },
        { id: 'de-e', label: 'e', shiftLabel: 'E', code: 'KeyE', finger: 'L_MIDDLE' },
        { id: 'de-r', label: 'r', shiftLabel: 'R', code: 'KeyR', finger: 'L_INDEX' },
        { id: 'de-t', label: 't', shiftLabel: 'T', code: 'KeyT', finger: 'L_INDEX' },
        { id: 'de-z', label: 'z', shiftLabel: 'Z', code: 'KeyY', finger: 'R_INDEX' },
        { id: 'de-u', label: 'u', shiftLabel: 'U', code: 'KeyU', finger: 'R_INDEX' },
        { id: 'de-i', label: 'i', shiftLabel: 'I', code: 'KeyI', finger: 'R_MIDDLE' },
        { id: 'de-o', label: 'o', shiftLabel: 'O', code: 'KeyO', finger: 'R_RING' },
        { id: 'de-p', label: 'p', shiftLabel: 'P', code: 'KeyP', finger: 'R_PINKY' },
        { id: 'de-ue', label: 'ü', shiftLabel: 'Ü', code: 'BracketLeft', finger: 'R_PINKY' },
        { id: 'de-pls', label: '+', shiftLabel: '*', code: 'BracketRight', finger: 'R_PINKY' },
        { id: 'de-ent', label: '↵', code: 'Enter', finger: 'R_PINKY', width: 1.4, isModifier: true, modifierType: 'enter' },
      ],
      [
        { id: 'de-caps', label: 'CAPS', code: 'CapsLock', finger: 'L_PINKY', width: 1.7, isModifier: true, modifierType: 'caps' },
        { id: 'de-a', label: 'a', shiftLabel: 'A', code: 'KeyA', finger: 'L_PINKY' },
        { id: 'de-s', label: 's', shiftLabel: 'S', code: 'KeyS', finger: 'L_RING' },
        { id: 'de-d', label: 'd', shiftLabel: 'D', code: 'KeyD', finger: 'L_MIDDLE' },
        { id: 'de-f', label: 'f', shiftLabel: 'F', code: 'KeyF', finger: 'L_INDEX', isHomeBump: true },
        { id: 'de-g', label: 'g', shiftLabel: 'G', code: 'KeyG', finger: 'L_INDEX' },
        { id: 'de-h', label: 'h', shiftLabel: 'H', code: 'KeyH', finger: 'R_INDEX' },
        { id: 'de-j', label: 'j', shiftLabel: 'J', code: 'KeyJ', finger: 'R_INDEX', isHomeBump: true },
        { id: 'de-k', label: 'k', shiftLabel: 'K', code: 'KeyK', finger: 'R_MIDDLE' },
        { id: 'de-l', label: 'l', shiftLabel: 'L', code: 'KeyL', finger: 'R_RING' },
        { id: 'de-oe', label: 'ö', shiftLabel: 'Ö', code: 'Semicolon', finger: 'R_PINKY' },
        { id: 'de-ae', label: 'ä', shiftLabel: 'Ä', code: 'Quote', finger: 'R_PINKY' },
        { id: 'de-hsh', label: '#', shiftLabel: "'", code: 'Backslash', finger: 'R_PINKY' },
      ],
      [
        { id: 'de-lsh', label: 'SHIFT', code: 'ShiftLeft', finger: 'L_PINKY', width: 1.35, isModifier: true, modifierType: 'shift-left' },
        { id: 'de-lt', label: '<', shiftLabel: '>', code: 'IntlBackslash', finger: 'L_PINKY' },
        { id: 'de-y', label: 'y', shiftLabel: 'Y', code: 'KeyZ', finger: 'L_PINKY' },
        { id: 'de-x', label: 'x', shiftLabel: 'X', code: 'KeyX', finger: 'L_RING' },
        { id: 'de-c', label: 'c', shiftLabel: 'C', code: 'KeyC', finger: 'L_MIDDLE' },
        { id: 'de-v', label: 'v', shiftLabel: 'V', code: 'KeyV', finger: 'L_INDEX' },
        { id: 'de-b', label: 'b', shiftLabel: 'B', code: 'KeyB', finger: 'L_INDEX' },
        { id: 'de-n', label: 'n', shiftLabel: 'N', code: 'KeyN', finger: 'R_INDEX' },
        { id: 'de-m', label: 'm', shiftLabel: 'M', code: 'KeyM', finger: 'R_INDEX' },
        { id: 'de-com', label: ',', shiftLabel: ';', code: 'Comma', finger: 'R_MIDDLE' },
        { id: 'de-dot', label: '.', shiftLabel: ':', code: 'Period', finger: 'R_RING' },
        { id: 'de-min', label: '-', shiftLabel: '_', code: 'Slash', finger: 'R_PINKY' },
        { id: 'de-rsh', label: 'SHIFT', code: 'ShiftRight', finger: 'R_PINKY', width: 2.35, isModifier: true, modifierType: 'shift-right' },
      ],
      [
        { id: 'de-space', label: 'SPACE', code: 'Space', finger: 'THUMB', width: 6.5, isModifier: true, modifierType: 'space' },
      ],
    ],
  },

  US: {
    id: 'US',
    name: 'QWERTY (US / International)',
    shortName: 'US QWERTY',
    subtitle: 'Standard US layout with ; \' [ ] / symbols',
    specialKeysPreview: [';', "'", '[ ]', '/', 'Y↔Z'],
    homeRowKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
    rows: [
      [
        { id: 'us-grv', label: '`', shiftLabel: '~', code: 'Backquote', finger: 'L_PINKY' },
        { id: 'us-1', label: '1', shiftLabel: '!', code: 'Digit1', finger: 'L_PINKY' },
        { id: 'us-2', label: '2', shiftLabel: '@', code: 'Digit2', finger: 'L_RING' },
        { id: 'us-3', label: '3', shiftLabel: '#', code: 'Digit3', finger: 'L_MIDDLE' },
        { id: 'us-4', label: '4', shiftLabel: '$', code: 'Digit4', finger: 'L_INDEX' },
        { id: 'us-5', label: '5', shiftLabel: '%', code: 'Digit5', finger: 'L_INDEX' },
        { id: 'us-6', label: '6', shiftLabel: '^', code: 'Digit6', finger: 'R_INDEX' },
        { id: 'us-7', label: '7', shiftLabel: '&', code: 'Digit7', finger: 'R_INDEX' },
        { id: 'us-8', label: '8', shiftLabel: '*', code: 'Digit8', finger: 'R_MIDDLE' },
        { id: 'us-9', label: '9', shiftLabel: '(', code: 'Digit9', finger: 'R_RING' },
        { id: 'us-0', label: '0', shiftLabel: ')', code: 'Digit0', finger: 'R_PINKY' },
        { id: 'us-min', label: '-', shiftLabel: '_', code: 'Minus', finger: 'R_PINKY' },
        { id: 'us-eq', label: '=', shiftLabel: '+', code: 'Equal', finger: 'R_PINKY' },
        { id: 'us-bs', label: '⌫', code: 'Backspace', finger: 'R_PINKY', width: 1.8, isModifier: true, modifierType: 'backspace' },
      ],
      [
        { id: 'us-tab', label: 'TAB', code: 'Tab', finger: 'L_PINKY', width: 1.4, isModifier: true, modifierType: 'tab' },
        { id: 'us-q', label: 'q', shiftLabel: 'Q', code: 'KeyQ', finger: 'L_PINKY' },
        { id: 'us-w', label: 'w', shiftLabel: 'W', code: 'KeyW', finger: 'L_RING' },
        { id: 'us-e', label: 'e', shiftLabel: 'E', code: 'KeyE', finger: 'L_MIDDLE' },
        { id: 'us-r', label: 'r', shiftLabel: 'R', code: 'KeyR', finger: 'L_INDEX' },
        { id: 'us-t', label: 't', shiftLabel: 'T', code: 'KeyT', finger: 'L_INDEX' },
        { id: 'us-y', label: 'y', shiftLabel: 'Y', code: 'KeyY', finger: 'R_INDEX' },
        { id: 'us-u', label: 'u', shiftLabel: 'U', code: 'KeyU', finger: 'R_INDEX' },
        { id: 'us-i', label: 'i', shiftLabel: 'I', code: 'KeyI', finger: 'R_MIDDLE' },
        { id: 'us-o', label: 'o', shiftLabel: 'O', code: 'KeyO', finger: 'R_RING' },
        { id: 'us-p', label: 'p', shiftLabel: 'P', code: 'KeyP', finger: 'R_PINKY' },
        { id: 'us-lbr', label: '[', shiftLabel: '{', code: 'BracketLeft', finger: 'R_PINKY' },
        { id: 'us-rbr', label: ']', shiftLabel: '}', code: 'BracketRight', finger: 'R_PINKY' },
        { id: 'us-bsl', label: '\\', shiftLabel: '|', code: 'Backslash', finger: 'R_PINKY', width: 1.4 },
      ],
      [
        { id: 'us-caps', label: 'CAPS', code: 'CapsLock', finger: 'L_PINKY', width: 1.7, isModifier: true, modifierType: 'caps' },
        { id: 'us-a', label: 'a', shiftLabel: 'A', code: 'KeyA', finger: 'L_PINKY' },
        { id: 'us-s', label: 's', shiftLabel: 'S', code: 'KeyS', finger: 'L_RING' },
        { id: 'us-d', label: 'd', shiftLabel: 'D', code: 'KeyD', finger: 'L_MIDDLE' },
        { id: 'us-f', label: 'f', shiftLabel: 'F', code: 'KeyF', finger: 'L_INDEX', isHomeBump: true },
        { id: 'us-g', label: 'g', shiftLabel: 'G', code: 'KeyG', finger: 'L_INDEX' },
        { id: 'us-h', label: 'h', shiftLabel: 'H', code: 'KeyH', finger: 'R_INDEX' },
        { id: 'us-j', label: 'j', shiftLabel: 'J', code: 'KeyJ', finger: 'R_INDEX', isHomeBump: true },
        { id: 'us-k', label: 'k', shiftLabel: 'K', code: 'KeyK', finger: 'R_MIDDLE' },
        { id: 'us-l', label: 'l', shiftLabel: 'L', code: 'KeyL', finger: 'R_RING' },
        { id: 'us-sem', label: ';', shiftLabel: ':', code: 'Semicolon', finger: 'R_PINKY' },
        { id: 'us-apo', label: "'", shiftLabel: '"', code: 'Quote', finger: 'R_PINKY' },
        { id: 'us-ent', label: '↵', code: 'Enter', finger: 'R_PINKY', width: 2.1, isModifier: true, modifierType: 'enter' },
      ],
      [
        { id: 'us-lsh', label: 'SHIFT', code: 'ShiftLeft', finger: 'L_PINKY', width: 2.35, isModifier: true, modifierType: 'shift-left' },
        { id: 'us-z', label: 'z', shiftLabel: 'Z', code: 'KeyZ', finger: 'L_PINKY' },
        { id: 'us-x', label: 'x', shiftLabel: 'X', code: 'KeyX', finger: 'L_RING' },
        { id: 'us-c', label: 'c', shiftLabel: 'C', code: 'KeyC', finger: 'L_MIDDLE' },
        { id: 'us-v', label: 'v', shiftLabel: 'V', code: 'KeyV', finger: 'L_INDEX' },
        { id: 'us-b', label: 'b', shiftLabel: 'B', code: 'KeyB', finger: 'L_INDEX' },
        { id: 'us-n', label: 'n', shiftLabel: 'N', code: 'KeyN', finger: 'R_INDEX' },
        { id: 'us-m', label: 'm', shiftLabel: 'M', code: 'KeyM', finger: 'R_INDEX' },
        { id: 'us-com', label: ',', shiftLabel: '<', code: 'Comma', finger: 'R_MIDDLE' },
        { id: 'us-dot', label: '.', shiftLabel: '>', code: 'Period', finger: 'R_RING' },
        { id: 'us-sls', label: '/', shiftLabel: '?', code: 'Slash', finger: 'R_PINKY' },
        { id: 'us-rsh', label: 'SHIFT', code: 'ShiftRight', finger: 'R_PINKY', width: 2.35, isModifier: true, modifierType: 'shift-right' },
      ],
      [
        { id: 'us-space', label: 'SPACE', code: 'Space', finger: 'THUMB', width: 6.5, isModifier: true, modifierType: 'space' },
      ],
    ],
  },
};

export interface TargetKeyMatch {
  key: KeyDef;
  needsShift: boolean;
  shiftSide: 'shift-left' | 'shift-right' | null;
}

/**
 * Find the KeyDef and shift modifier needed to type a target character on the given layout.
 */
export function findKeyForChar(
  layoutId: KeyboardLayoutId,
  char: string
): TargetKeyMatch | null {
  const layout = KEYBOARD_LAYOUTS[layoutId];
  if (!char) return null;

  if (char === ' ') {
    const spaceKey = layout.rows[4][0];
    return { key: spaceKey, needsShift: false, shiftSide: null };
  }

  for (const row of layout.rows) {
    for (const k of row) {
      if (k.isModifier) continue;
      if (k.label === char) {
        return { key: k, needsShift: false, shiftSide: null };
      }
      if (k.shiftLabel === char) {
        const hand = FINGER_INFO[k.finger].hand;
        const shiftSide = hand === 'left' ? 'shift-right' : 'shift-left';
        return { key: k, needsShift: true, shiftSide };
      }
    }
  }

  // Fallback for uppercase umlauts/accents (e.g. Ü, Ö, Ä, É, À, È on CH where Shift types è/é/à)
  const lower = char.toLowerCase();
  for (const row of layout.rows) {
    for (const k of row) {
      if (k.isModifier) continue;
      if (k.label.toLowerCase() === lower || k.shiftLabel?.toLowerCase() === lower) {
        const isUpper = char !== lower;
        const hand = FINGER_INFO[k.finger].hand;
        const shiftSide = isUpper ? (hand === 'left' ? 'shift-right' : 'shift-left') : null;
        return { key: k, needsShift: isUpper, shiftSide };
      }
    }
  }

  return null;
}

export function getFingerForChar(layoutId: KeyboardLayoutId, char: string): FingerId | null {
  const match = findKeyForChar(layoutId, char);
  return match ? match.key.finger : null;
}

export function formatKeyDisplay(char: string): string {
  if (char === ' ') return 'SPACE';
  if (char === '\n') return 'ENTER';
  return char.toUpperCase();
}
