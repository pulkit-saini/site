import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const HER_NAME = "Wifey";
const YOUR_NAME = "Sandeep";

const ICONS = {
  redHeart: "\u2764\uFE0F",
  pinkHeart: "\uD83D\uDC97",
  sparklingHeart: "\uD83D\uDC96",
  rose: "\uD83C\uDF39",
  tease: "\uD83D\uDE1C",
  hmm: "\uD83E\uDD28",
  laugh: "\uD83D\uDE02",
  calm: "\uD83D\uDE0C",
  cross: "\u274C",
  smirk: "\uD83D\uDE0F",
  dizzy: "\uD83D\uDCAB",
  heartEyes: "\uD83D\uDE0D",
  camera: "\uD83D\uDCF8",
  smile: "\uD83D\uDE0A",
  couple: "\uD83D\uDC91",
  notes: "\u266B",
  filledHeart: "\u2665",
};

const FUNNY_NO_LINES = [
  `Are you sure? ${ICONS.hmm}`,
  `Nice joke ${ICONS.laugh}`,
  `Try harder ${ICONS.calm}`,
  `System error ${ICONS.cross}`,
  `You can't escape ${ICONS.smirk}`,
];

const MEMORY_CARDS = [
  {
    caption: `Our first memory ${ICONS.dizzy}`,
    bg: "linear-gradient(140deg, #ffd7e6, #ffe8d9)",
    image: "/photo1.jpg",
  },
  {
    caption: `My favourite smile ${ICONS.heartEyes}`,
    bg: "linear-gradient(140deg, #ffd3db, #fff1c8)",
    image: "/photo2.jpg",
  },
  {
    caption: `Forever us ${ICONS.redHeart}`,
    bg: "linear-gradient(140deg, #ffc9d8, #ffe6ef)",
    image: "/photo3.jpg",
  },
];

function App() {
  const [screen, setScreen] = useState("loading");
  const [isFading, setIsFading] = useState(false);

  const [giftStarted, setGiftStarted] = useState(false);
  const [giftUnwrapped, setGiftUnwrapped] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);
  const [giftHeartRise, setGiftHeartRise] = useState(false);
  const [giftBurst, setGiftBurst] = useState(false);

  // Locked Heart Scene
  const [lockedHearts, setLockedHearts] = useState([]);
  const [heartsClicked, setHeartsClicked] = useState(0);
  const [heartUnlocked, setHeartUnlocked] = useState(false);
  const [clickedMessages, setClickedMessages] = useState([]);

  // Memory Sparks Scene
  const [sparkIndex, setSparkIndex] = useState(0);

  // Mini Game Scene
  const [gameWords, setGameWords] = useState([]);
  const [gameSuccess, setGameSuccess] = useState(false);

  const [noAttempts, setNoAttempts] = useState(0);
  const [noLabel, setNoLabel] = useState(`NO ${ICONS.tease}`);
  const [showDestinyPopup, setShowDestinyPopup] = useState(false);
  const [noButtonState, setNoButtonState] = useState({
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    jumpX: 0,
    jumpY: 0,
  });

  const [trailHearts, setTrailHearts] = useState([]);

  const arenaRef = useRef(null);
  const noButtonRef = useRef(null);
  const timerIds = useRef([]);
  const lastMoveTs = useRef(0);
  const lastTrailTs = useRef(0);
  const successAudioRef = useRef(null);
  const bgMusicRef = useRef(null);

  const sparkles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        delay: `${Math.random() * 3}s`,
        duration: `${2 + Math.random() * 4}s`,
      })),
    []
  );

  const floatingHearts = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 6}s`,
        duration: `${8 + Math.random() * 8}s`,
        size: `${16 + Math.random() * 18}px`,
      })),
    []
  );

  const petals = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 5}s`,
        duration: `${6 + Math.random() * 8}s`,
        drift: `${-30 + Math.random() * 60}px`,
      })),
    []
  );

  const schedule = useCallback((cb, delay) => {
    const id = setTimeout(cb, delay);
    timerIds.current.push(id);
  }, []);

  const transitionTo = useCallback(
    (nextScreen) => {
      setIsFading(true);
      schedule(() => {
        setScreen(nextScreen);
        setIsFading(false);
      }, 650);
    },
    [schedule]
  );



  const placeNoButton = useCallback(() => {
    if (!arenaRef.current || !noButtonRef.current) {
      return;
    }

    const arena = arenaRef.current.getBoundingClientRect();
    const btn = noButtonRef.current.getBoundingClientRect();

    const maxX = Math.max(8, arena.width - btn.width - 8);
    const maxY = Math.max(8, arena.height - btn.height - 8);

    const x = Math.min(Math.max(arena.width * 0.6, 8), maxX);
    const y = Math.min(Math.max(arena.height * 0.45, 8), maxY);

    setNoButtonState((old) => ({
      ...old,
      x,
      y,
    }));
  }, []);

  const moveNoButton = useCallback(() => {
    if (!arenaRef.current || !noButtonRef.current) {
      return;
    }

    const arena = arenaRef.current.getBoundingClientRect();
    const btn = noButtonRef.current.getBoundingClientRect();

    const maxX = Math.max(8, arena.width - btn.width - 8);
    const maxY = Math.max(8, arena.height - btn.height - 8);

    const random = (min, max) => Math.random() * (max - min) + min;

    setNoButtonState({
      x: random(8, maxX),
      y: random(8, maxY),
      rotate: random(-22, 22),
      scale: random(0.82, 1.05),
      jumpX: random(-12, 12),
      jumpY: random(-16, 10),
    });
  }, []);

  const teaseNoButton = useCallback(() => {
    if (screen !== "proposal") {
      return;
    }

    setNoAttempts((prev) => {
      const next = prev + 1;
      setNoLabel(FUNNY_NO_LINES[(next - 1) % FUNNY_NO_LINES.length]);
      if (next >= 15) {
        setShowDestinyPopup(true);
      }
      return next;
    });

    moveNoButton();
  }, [moveNoButton, screen]);

  const onArenaMouseMove = useCallback(
    (event) => {
      if (screen !== "proposal") {
        return;
      }

      if (window.matchMedia("(pointer: coarse)").matches) {
        return;
      }

      if (!noButtonRef.current) {
        return;
      }

      const now = Date.now();
      if (now - lastMoveTs.current < 140) {
        return;
      }

      const rect = noButtonRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const dist = Math.hypot(dx, dy);

      if (dist < 125) {
        lastMoveTs.current = now;
        teaseNoButton();
      }
    },
    [screen, teaseNoButton]
  );

  const onYes = useCallback(() => {
    setShowDestinyPopup(false);
    
    // Stop background music
    if (bgMusicRef.current) {
      bgMusicRef.current.pause();
      bgMusicRef.current.currentTime = 0;
    }
    
    // Play success song
    if (!successAudioRef.current) {
      successAudioRef.current = new Audio('/ReelAudio-60311.mp3');
      successAudioRef.current.volume = 0.7;
      successAudioRef.current.loop = true;
    }
    successAudioRef.current.currentTime = 0;
    successAudioRef.current.play().catch(err => console.log('Audio play failed:', err));
    
    transitionTo("success");
  }, [transitionTo]);

  const onGiftOpen = useCallback(() => {
    if (giftStarted) {
      return;
    }

    // Start background music on first user interaction
    if (!bgMusicRef.current) {
      bgMusicRef.current = new Audio('/background-music.mp3');
      bgMusicRef.current.volume = 0.4;
      bgMusicRef.current.loop = true;
      bgMusicRef.current.play().catch(err => console.log('Background music play failed:', err));
    }

    setGiftStarted(true);
    schedule(() => setGiftUnwrapped(true), 450);
    schedule(() => setGiftOpened(true), 1000);
    schedule(() => setGiftHeartRise(true), 1400);
    schedule(() => setGiftBurst(true), 2000);
    schedule(() => transitionTo("locked-heart"), 2900);
  }, [giftStarted, schedule, transitionTo]);

  // Locked Heart Scene Functions
  const spawnLockedHeart = useCallback(() => {
    const messages = [
      `You are special ??`,
      `You make me smile ??`,
      `You are my peace ??`,
    ];

    const newHeart = {
      id: Date.now(),
      left: `${15 + Math.random() * 70}%`,
      top: `${20 + Math.random() * 60}%`,
      message: messages[heartsClicked] || messages[0],
    };

    setLockedHearts((prev) => [...prev, newHeart]);
  }, [heartsClicked]);

  const onLockedHeartClick = useCallback((heartId, message) => {
    setLockedHearts((prev) => prev.filter((h) => h.id !== heartId));
    
    const msgId = Date.now();
    setClickedMessages((prev) => [...prev, { id: msgId, text: message }]);
    
    schedule(() => {
      setClickedMessages((prev) => prev.filter((m) => m.id !== msgId));
    }, 2000);

    setHeartsClicked((prev) => {
      const next = prev + 1;
      if (next >= 3) {
        schedule(() => setHeartUnlocked(true), 400);
        schedule(() => transitionTo("memory-sparks"), 2200);
      } else {
        schedule(() => spawnLockedHeart(), 800);
      }
      return next;
    });
  }, [schedule, transitionTo, spawnLockedHeart]);

  // Mini Game Functions
  const initMiniGame = useCallback(() => {
    const words = ["LOVE", "TRUST", "FOREVER", "YOU"];
    const positioned = words.map((word, i) => ({
      id: i,
      word,
      left: `${20 + i * 20}%`,
      top: `${30 + (i % 2) * 25}%`,
    }));
    setGameWords(positioned);
  }, []);

  const moveGameWords = useCallback(() => {
    setGameWords((prev) =>
      prev.map((w) => ({
        ...w,
        left: `${10 + Math.random() * 80}%`,
        top: `${20 + Math.random() * 60}%`,
      }))
    );
  }, []);

  const onWordClick = useCallback((word) => {
    if (word === "LOVE") {
      setGameSuccess(true);
      schedule(() => transitionTo("proposal"), 2200);
    } else {
      moveGameWords();
    }
  }, [schedule, transitionTo, moveGameWords]);

  useEffect(() => {
    schedule(() => {
      setScreen("gift");
    }, 2200);

    return () => {
      timerIds.current.forEach((id) => clearTimeout(id));
      timerIds.current = [];
      
      // Cleanup audios
      if (bgMusicRef.current) {
        bgMusicRef.current.pause();
        bgMusicRef.current = null;
      }
      if (successAudioRef.current) {
        successAudioRef.current.pause();
        successAudioRef.current = null;
      }
    };
  }, [schedule]);

  useEffect(() => {
    if (screen === "locked-heart" && lockedHearts.length === 0 && heartsClicked < 3) {
      schedule(() => spawnLockedHeart(), 600);
    }
  }, [screen, lockedHearts.length, heartsClicked, spawnLockedHeart, schedule]);

  useEffect(() => {
    if (screen === "memory-sparks") {
      const memories = [
        `The day I met you� something changed ??`,
        `Your smile became my favorite place ??`,
        `You turned ordinary days into magic ?`,
        `And today� I want to ask you something�`,
      ];

      memories.forEach((_, index) => {
        schedule(() => setSparkIndex(index + 1), 1800 * index + 800);
      });

      schedule(() => transitionTo("mini-game"), 1800 * memories.length + 1200);
    }
  }, [screen, schedule, transitionTo]);

  useEffect(() => {
    if (screen === "mini-game") {
      initMiniGame();
      const interval = setInterval(moveGameWords, 2000);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [screen, initMiniGame, moveGameWords]);

  useEffect(() => {
    if (screen === "proposal") {
      const raf = requestAnimationFrame(placeNoButton);
      const onResize = () => placeNoButton();
      window.addEventListener("resize", onResize);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", onResize);
      };
    }
    return undefined;
  }, [placeNoButton, screen]);

  useEffect(() => {
    const onPointerMove = (event) => {
      if (window.matchMedia("(pointer: coarse)").matches) {
        return;
      }

      const now = Date.now();
      if (now - lastTrailTs.current < 55) {
        return;
      }
      lastTrailTs.current = now;

      const id = `${now}-${Math.random()}`;
      const heart = {
        id,
        x: event.clientX,
        y: event.clientY,
        symbol: Math.random() > 0.5 ? ICONS.pinkHeart : ICONS.sparklingHeart,
        rotate: -20 + Math.random() * 40,
      };

      setTrailHearts((prev) => [...prev.slice(-24), heart]);
      const timeoutId = setTimeout(() => {
        setTrailHearts((prev) => prev.filter((item) => item.id !== id));
      }, 800);
      timerIds.current.push(timeoutId);
    };

    window.addEventListener("pointermove", onPointerMove);
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  return (
    <div className={`app-shell screen-${screen}`}>
      <div className="ambient-gradient" />

      {screen !== "loading" && (
        <>
          <div className="floating-hearts" aria-hidden="true">
            {floatingHearts.map((heart) => (
              <span
                key={`f-heart-${heart.id}`}
                style={{
                  left: heart.left,
                  animationDelay: heart.delay,
                  animationDuration: heart.duration,
                  fontSize: heart.size,
                }}
              >
                {ICONS.filledHeart}
              </span>
            ))}
          </div>

          <div className="sparkles" aria-hidden="true">
            {sparkles.map((sparkle) => (
              <span
                key={`sparkle-${sparkle.id}`}
                style={{
                  left: sparkle.left,
                  top: sparkle.top,
                  animationDelay: sparkle.delay,
                  animationDuration: sparkle.duration,
                }}
              />
            ))}
          </div>
        </>
      )}

      {screen === "success" && (
        <div className="falling-petals" aria-hidden="true">
          {petals.map((petal) => (
            <span
              key={`petal-${petal.id}`}
              style={{
                left: petal.left,
                animationDelay: petal.delay,
                animationDuration: petal.duration,
                "--drift": petal.drift,
              }}
            />
          ))}
        </div>
      )}

      <main className={`scene ${isFading ? "is-fading" : ""}`}>
        {screen === "loading" && (
          <section className="loading-screen">
            <div className="loader-heart" aria-hidden="true">
              {ICONS.redHeart}
            </div>
            <h1>{`Preparing something magical for you... ${ICONS.redHeart}`}</h1>
          </section>
        )}

        {screen === "gift" && (
          <section className="gift-screen">
            <h1>{`I made something for you... ${ICONS.redHeart}`}</h1>
            <p>Open it slowly</p>

            <button
              type="button"
              className={`gift-box ${giftStarted ? "is-opening" : ""} ${
                giftUnwrapped ? "is-unwrapped" : ""
              } ${giftOpened ? "is-open" : ""}`}
              onClick={onGiftOpen}
              aria-label="Open gift"
            >
              <span className="gift-glow" />
              <span className="gift-body" />
              <span className="gift-ribbon-v" />
              <span className="gift-ribbon-h" />
              <span className="gift-lid" />
              <span className={`gift-heart ${giftHeartRise ? "rise" : ""}`}>{ICONS.sparklingHeart}</span>
            </button>

            <div className={`gift-burst ${giftBurst ? "show" : ""}`} aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i / 12) * Math.PI * 2;
                return (
                  <span
                    key={`burst-${i}`}
                    style={{
                      "--tx": `${Math.cos(angle) * 190}px`,
                      "--ty": `${Math.sin(angle) * 160}px`,
                      animationDelay: `${i * 0.03}s`,
                    }}
                  >
                    {ICONS.redHeart}
                  </span>
                );
              })}
            </div>
          </section>
        )}

        {screen === "locked-heart" && (
          <section className="locked-heart-screen">
            <div className={`main-heart ${heartUnlocked ? "unlocked" : ""}`}>
              <span className="heart-icon">{ICONS.sparklingHeart}</span>
              <span className="lock-icon">{heartUnlocked ? "??" : "??"}</span>
            </div>

            <h1>{heartUnlocked ? `Heart Unlocked! ??` : `My heart is locked... ??`}</h1>
            <p>{heartUnlocked ? `You have the key...` : `But only YOU can open it ??`}</p>
            
            {!heartUnlocked && (
              <p className="heart-hint">Click the floating hearts ({heartsClicked}/3)</p>
            )}

            <div className="floating-clickable-hearts">
              {lockedHearts.map((heart) => (
                <button
                  key={heart.id}
                  className="clickable-heart"
                  style={{ left: heart.left, top: heart.top }}
                  onClick={() => onLockedHeartClick(heart.id, heart.message)}
                  type="button"
                >
                  {ICONS.pinkHeart}
                </button>
              ))}
            </div>

            <div className="clicked-messages">
              {clickedMessages.map((msg) => (
                <div key={msg.id} className="message-popup">
                  {msg.text}
                </div>
              ))}
            </div>
          </section>
        )}

        {screen === "memory-sparks" && (
          <section className="memory-sparks-screen">
            <div className="spark-container">
              {[
                `The day I met you� something changed ??`,
                `Your smile became my favorite place ??`,
                `You turned ordinary days into magic ?`,
                `And today� I want to ask you something�`,
              ].map((text, index) => (
                <p
                  key={index}
                  className={`spark-line ${index < sparkIndex ? "visible" : ""}`}
                  style={{ animationDelay: `${index * 0.3}s` }}
                >
                  {text}
                </p>
              ))}
            </div>
          </section>
        )}

        {screen === "mini-game" && (
          <section className="mini-game-screen">
            {!gameSuccess ? (
              <>
                <h1>Catch LOVE ??</h1>
                <p>Click on the word LOVE</p>

                <div className="word-arena">
                  {gameWords.map((w) => (
                    <button
                      key={w.id}
                      className="game-word"
                      style={{ left: w.left, top: w.top }}
                      onClick={() => onWordClick(w.word)}
                      type="button"
                    >
                      {w.word}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="game-success">
                <div className="success-hearts">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span key={i} style={{ animationDelay: `${i * 0.1}s` }}>
                      {ICONS.sparklingHeart}
                    </span>
                  ))}
                </div>
                <h1>Good choice... ??</h1>
                <p>Always choose LOVE ??</p>
              </div>
            )}
          </section>
        )}

        {screen === "proposal" && (
          <section className="proposal-screen" onMouseMove={onArenaMouseMove}>
            <h1>{`Hey ${HER_NAME} ??`}</h1>
            <p className="proposal-intro">I tried to hide it� but my heart says it loud�</p>
            <h2>{`Will you be my Valentine? ${ICONS.rose}`}</h2>

            <div className="proposal-arena" ref={arenaRef}>
              <button className="yes-btn" type="button" onClick={onYes}>
                {`YES ${ICONS.sparklingHeart}`}
              </button>

              <button
                className="no-btn"
                ref={noButtonRef}
                type="button"
                onMouseEnter={teaseNoButton}
                onClick={teaseNoButton}
                style={{
                  left: `${noButtonState.x}px`,
                  top: `${noButtonState.y}px`,
                  transform: `translate(${noButtonState.jumpX}px, ${noButtonState.jumpY}px) rotate(${noButtonState.rotate}deg) scale(${noButtonState.scale})`,
                }}
              >
                {noLabel}
              </button>
            </div>

            <p className="no-counter">No attempts: {noAttempts}</p>

            {showDestinyPopup && (
              <div className="destiny-popup" role="dialog" aria-modal="true">
                <p>{`Destiny already chose YES ${ICONS.sparklingHeart}`}</p>
                <button type="button" onClick={onYes}>
                  {`Accept Destiny ${ICONS.redHeart}`}
                </button>
              </div>
            )}
          </section>
        )}

        {screen === "success" && (
          <section className="success-screen">
            <div className="yes-burst" aria-hidden="true">
              {Array.from({ length: 14 }).map((_, i) => {
                const angle = (i / 14) * Math.PI * 2;
                return (
                  <span
                    key={`yes-burst-${i}`}
                    style={{
                      "--tx": `${Math.cos(angle) * 140}px`,
                      "--ty": `${Math.sin(angle) * 110}px`,
                    }}
                  >
                    {ICONS.sparklingHeart}
                  </span>
                );
              })}
            </div>

            <h1>{`You said YES ${ICONS.redHeart}`}</h1>
            <h2>{`Best decision ever ${ICONS.calm}`}</h2>

            <section className="memory-section">
              <h3>Our Memories</h3>
              <div className="memory-grid">
                {MEMORY_CARDS.map((card, index) => (
                  <article
                    key={card.caption}
                    className="memory-card"
                    style={{
                      background: card.bg,
                      transform: `rotate(${index % 2 === 0 ? -3 : 3}deg)`,
                    }}
                  >
                    <div className="memory-photo">
                      <img src={card.image} alt={card.caption} />
                    </div>
                    <p>{card.caption}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="letter-section">
              <h3>My Love ❤️,</h3>
              <p>Sometimes I sit quietly and think about my life… and I realize there is a clear line — the life before you, and the life after you. Because when you came into my world, everything changed in the most beautiful way.</p>
              <p>Before you, life was just moving… normal, routine, incomplete. But then you arrived, and suddenly my days had warmth, my nights had peace, and my heart had a home. You didn't just become a part of my life — you transformed it. You filled empty spaces I didn't even know existed. You brought laughter where there was silence, comfort where there was restlessness, and love where there was ordinary living.</p>
              <p>You are not just my wife… you are my safe place, my partner, my happiness, my calm in chaos, and the most beautiful blessing life has given me. The way you care, the way you understand, the way you stand beside me — it makes me feel stronger, loved, and complete.</p>
              <p>I love our little moments — our talks, our smiles, even our silly things. With you, even simple days feel special. You made love feel real, pure, and gentle. And no matter how much time passes, my heart still chooses you, again and again, every single day.</p>
              <p>Thank you for coming into my life and changing it with your love, your warmth, and your presence. I may not always say it perfectly, but please know this — you matter to me more than words can ever explain.</p>
              <p>I love you — not just for today, but for every tomorrow we will share together.</p>
              <p className="letter-signoff">{`Forever Yours,`}<br />{`${YOUR_NAME} ${ICONS.redHeart}`}</p>
            </section>
          </section>
        )}
      </main>

      <div className="cursor-trail" aria-hidden="true">
        {trailHearts.map((heart) => (
          <span
            key={heart.id}
            style={{
              left: heart.x,
              top: heart.y,
              transform: `translate(-50%, -50%) rotate(${heart.rotate}deg)`,
            }}
          >
            {heart.symbol}
          </span>
        ))}
      </div>
    </div>
  );
}

export default App;

