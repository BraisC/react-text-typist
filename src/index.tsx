import { useEffect, useState, useRef, useMemo } from 'react';

import './styles.scss';

interface TyperProps {
  sentences: string[];
  startDelay?: number;
  cursorDelay?: number;
  className?: string;
  cursorClassName?: string;
  cursorColor?: string;
  cursorBlinkSpeed?: number;
  showCursor?: boolean;
  hideCursorOnFinish?: boolean;
  cursorSmooth?: boolean;
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseTime?: number;
  loop?: boolean;
  style?: React.CSSProperties;
  defaultText?: string;
  onTypeFinish?: () => void;
}

const Typer: React.FC<TyperProps> = ({
  sentences,
  startDelay = 0,
  cursorDelay = startDelay,
  className = '',
  cursorClassName = '',
  cursorColor = '',
  cursorBlinkSpeed = 700,
  showCursor = true,
  hideCursorOnFinish = false,
  cursorSmooth = false,
  typingSpeed = 80,
  deletingSpeed = 30,
  pauseTime = 1000,
  loop = true,
  style = {},
  defaultText = '',
  onTypeFinish = () => {},
}: TyperProps) => {
  const [text, setText] = useState(defaultText);
  const [isFinished, setIsFinished] = useState(false);

  // Latest props, read by the typing loop on every tick. Keeping them in a ref
  // means re-renders (e.g. a new inline `sentences` array or `onTypeFinish`
  // callback) never restart the loop.
  const latest = useRef({ sentences, typingSpeed, deletingSpeed, pauseTime, loop, onTypeFinish });
  useEffect(() => {
    latest.current = { sentences, typingSpeed, deletingSpeed, pauseTime, loop, onTypeFinish };
  });

  useEffect(() => {
    let timer = 0;
    let current = defaultText;
    let sentenceIndex = 0;
    let isDeleting = false;

    const tick = () => {
      const { sentences: list, typingSpeed: typing, deletingSpeed: deleting } = latest.current;
      if (list.length === 0) return;
      const fullText = list[sentenceIndex % list.length];

      if (isDeleting) {
        if (current === '') {
          // Sentence fully deleted: move on to the next one.
          isDeleting = false;
          sentenceIndex += 1;
        } else {
          current = current.slice(0, -1);
          setText(current);
        }
        timer = window.setTimeout(tick, deleting);
        return;
      }

      if (current !== fullText) {
        current = fullText.substring(0, current.length + 1);
        setText(current);
        timer = window.setTimeout(tick, typing);
        return;
      }

      // Sentence fully typed.
      const isLastSentence = sentenceIndex % list.length === list.length - 1;
      if (!latest.current.loop && isLastSentence) {
        setIsFinished(true);
        latest.current.onTypeFinish();
        return;
      }

      timer = window.setTimeout(() => {
        isDeleting = true;
        timer = window.setTimeout(tick, latest.current.deletingSpeed);
      }, latest.current.pauseTime);
    };

    timer = window.setTimeout(tick, startDelay);

    return () => window.clearTimeout(timer);
    // The loop runs once per mount; props are read through `latest`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDelay]);

  const styledSpan = useMemo(
    () =>
      ({
        opacity: 0,
        visibility: showCursor ? 'visible' : 'hidden',
        color: cursorColor,
        animation: `blink ${cursorBlinkSpeed}ms ${cursorSmooth ? '' : 'steps(1)'} infinite`,
        animationDelay: `${cursorDelay}ms`,
      }) as React.CSSProperties,
    [cursorBlinkSpeed, cursorColor, cursorDelay, cursorSmooth, showCursor]
  );

  return (
    <span style={style}>
      <span className={className}>{text}</span>
      {!(isFinished && hideCursorOnFinish) && (
        <span className={`typist-cursor ${`${cursorClassName} ${className}`}`} style={styledSpan}>
          |
        </span>
      )}
    </span>
  );
};

export default Typer;
