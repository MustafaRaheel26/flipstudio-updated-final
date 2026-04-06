// src/components/EnhancedPreloader.jsx
import React, { useEffect, useRef, useState } from 'react';
import './EnhancedPreloader.css';

const EnhancedPreloader = () => {
  const [loading, setLoading] = useState(true);
  const [flipLetters, setFlipLetters] = useState([]);
  const [studioLetters, setStudioLetters] = useState([]);
  const preloaderRef = useRef(null);

  const shuffleArray = (array) => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  const TIMING = {
    INITIAL_DELAY: 1000,
    JUMBLE_INTERVAL: 120, // 🔥 smoother + less repetition feel
    SETTLE_DELAY: 400,
    STUDIO_START_DELAY: 600,
    FINAL_WORDS_PAUSE: 1500,
    FADE_OUT_DURATION: 2000,
  };

  useEffect(() => {
    document.body.classList.add('preloader-active');

    const flipWord = ['F', 'L', 'I', 'P'];
    const studioWord = ['S', 'T', 'U', 'D', 'I', 'O'];

    const flipPool = [...flipWord];
    const studioPool = [...studioWord];

    setFlipLetters(shuffleArray(flipPool));
    setStudioLetters(shuffleArray(studioPool));

    const animationTimeout = setTimeout(() => {
      const startTime = Date.now();

      const flipStarted = Array(4).fill(false);
      const studioStarted = Array(6).fill(false);

      const flipLocked = Array(4).fill(false);
      const studioLocked = Array(6).fill(false);

      const flipSettleStartTimes = Array(4).fill(0);
      const studioSettleStartTimes = Array(6).fill(0);

      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;

        // FLIP timing
        for (let i = 0; i < flipWord.length; i++) {
          const shouldStartTime = i * TIMING.SETTLE_DELAY;

          if (elapsed >= shouldStartTime && !flipStarted[i]) {
            flipStarted[i] = true;
            flipSettleStartTimes[i] = Date.now();
          }

          if (flipStarted[i] && !flipLocked[i]) {
            if (Date.now() - flipSettleStartTimes[i] >= 800) {
              flipLocked[i] = true;
            }
          }
        }

        // STUDIO timing
        const studioElapsed = elapsed - TIMING.STUDIO_START_DELAY;

        if (studioElapsed > 0) {
          for (let i = 0; i < studioWord.length; i++) {
            const shouldStartTime = i * TIMING.SETTLE_DELAY;

            if (studioElapsed >= shouldStartTime && !studioStarted[i]) {
              studioStarted[i] = true;
              studioSettleStartTimes[i] = Date.now();
            }

            if (studioStarted[i] && !studioLocked[i]) {
              if (Date.now() - studioSettleStartTimes[i] >= 800) {
                studioLocked[i] = true;
              }
            }
          }
        }

        // ✅ PERFECT SHUFFLE (NO LENGTH ISSUE, NO DUPLICATES)
        setFlipLetters(prev => {
          const shuffled = shuffleArray(flipPool);

          return shuffled.map((letter, i) => {
            if (flipLocked[i]) return flipWord[i];

            if (flipStarted[i]) {
              const progress = Math.min(
                1,
                (Date.now() - flipSettleStartTimes[i]) / 800
              );

              return Math.random() < progress * 0.85
                ? flipWord[i]
                : letter;
            }

            return letter;
          });
        });

        setStudioLetters(prev => {
          const shuffled = shuffleArray(studioPool);

          return shuffled.map((letter, i) => {
            if (studioLocked[i]) return studioWord[i];

            if (studioStarted[i]) {
              const progress = Math.min(
                1,
                (Date.now() - studioSettleStartTimes[i]) / 800
              );

              return Math.random() < progress * 0.85
                ? studioWord[i]
                : letter;
            }

            return letter;
          });
        });

        // Finish animation
        if (flipLocked.every(Boolean) && studioLocked.every(Boolean)) {
          clearInterval(interval);

          setTimeout(() => {
            if (preloaderRef.current) {
              preloaderRef.current.style.transition =
                `opacity ${TIMING.FADE_OUT_DURATION}ms ease-in-out`;
              preloaderRef.current.style.opacity = '0';

              setTimeout(() => {
                setLoading(false);
                document.body.classList.remove('preloader-active');
              }, TIMING.FADE_OUT_DURATION);
            }
          }, TIMING.FINAL_WORDS_PAUSE);
        }
      }, TIMING.JUMBLE_INTERVAL);

      return () => clearInterval(interval);
    }, TIMING.INITIAL_DELAY);

    return () => {
      clearTimeout(animationTimeout);
      document.body.classList.remove('preloader-active');
    };
  }, []);

  if (!loading) return null;

  return (
    <div className="enhanced-preloader" ref={preloaderRef}>
      <div className="preloader-content">
        <div className="words-wrapper">
          <div className="word-container flip-word">
            {flipLetters.map((letter, index) => (
              <div key={`flip-${index}`} className="letter-container">
                <div className="text-stroke">{letter}</div>
                <div className="text-mask">{letter}</div>
                <div className="text-final">{letter}</div>
              </div>
            ))}
          </div>

          <div className="word-container studio-word">
            {studioLetters.map((letter, index) => (
              <div key={`studio-${index}`} className="letter-container">
                <div className="text-stroke">{letter}</div>
                <div className="text-mask">{letter}</div>
                <div className="text-final">{letter}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedPreloader;