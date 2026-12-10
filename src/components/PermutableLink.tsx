import { useEffect, useRef, useState } from 'react';

const TR_LETTERS = 'abcçdefgğhıijklmnoöprsştuüvyz'.split('');
const TR_INDEX = new Map<string, number>();
TR_LETTERS.forEach((ch, idx) => TR_INDEX.set(ch, idx));

function permuteTurkishWord(word: string): string {
  const lower = word.toLocaleLowerCase('tr-TR');
  const indices: number[] = [];
  for (let i = 0; i < lower.length; i++) {
    const idx = TR_INDEX.get(lower[i]);
    indices.push(idx !== undefined ? idx : 0);
  }
  if (indices.length === 0) return word;

  const maxIdx = TR_LETTERS.length - 1;
  let gate = false;
  if (indices[indices.length - 1] < maxIdx) {
    indices[indices.length - 1]++;
  } else {
    indices[indices.length - 1] = 0;
    for (let i = indices.length - 2; i >= 0; i--) {
      if (indices[i] < maxIdx) {
        indices[i]++;
        gate = true;
        break;
      } else {
        indices[i] = 0;
      }
    }
    if (!gate) {
      indices.unshift(0);
    }
  }

  let out = TR_LETTERS[indices[0]].toLocaleUpperCase('tr-TR');
  for (let i = 1; i < indices.length; i++) {
    out += TR_LETTERS[indices[i]];
  }
  return out;
}

interface PermutableLinkProps {
  label: string;
  prefix?: string;
  onClick: () => void;
}

export function PermutableLink({ label, prefix = '', onClick }: PermutableLinkProps) {
  const fullLabel = prefix ? `${prefix} ${label}` : label;
  const [display, setDisplay] = useState(fullLabel);
  const timerRef = useRef<number | null>(null);
  const wordRef = useRef<string>(label);

  const stop = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    wordRef.current = label;
    setDisplay(fullLabel);
  };

  const start = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    wordRef.current = label;
    timerRef.current = window.setInterval(() => {
      const nextWord = permuteTurkishWord(wordRef.current);
      wordRef.current = nextWord;
      setDisplay(prefix ? `${prefix} ${nextWord}` : nextWord);
    }, 20);
  };

  useEffect(() => {
    setDisplay(fullLabel);
    wordRef.current = label;
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, [fullLabel, label]);

  return (
    <button
      type="button"
      className="babel-link"
      onMouseEnter={start}
      onMouseLeave={stop}
      onClick={() => {
        stop();
        onClick();
      }}
    >
      {display}
    </button>
  );
}
