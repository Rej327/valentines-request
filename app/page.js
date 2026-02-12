"use client";
import { useState } from "react";
import confetti from "canvas-confetti";

export default function Home() {
  const [yesPressed, setYesPressed] = useState(false);
  const [showShield, setShowShield] = useState(false);
  const [shieldTimeout, setShieldTimeout] = useState(null);
  const [blockText, setBlockText] = useState("Block!");
  const [noPosition, setNoPosition] = useState({
    top: "auto",
    left: "auto",
    position: "relative",
  });
  const [isRunning, setIsRunning] = useState(false);
  const [headerText, setHeaderText] = useState("Smash the answer!");

  // Tenor Hamster Links
  const HAMSTER_YES =
    "https://media.tenor.com/awlXAXpEWHgAAAAi/ebichu-hamster.gif"; // Ebichu
  const HAMSTER_NO =
    "https://media.tenor.com/hev2QxiRf8MAAAAi/hamtaro-hamster.gif"; // Hamtaro
  const HAMSTER_CELEBRATION =
    "https://media.tenor.com/nqsiORvzbZgAAAAi/kawaii-love-you.gif";
  // CHANGED: Static image for testing "removed" issue
  const HAMSTER_RUN =
    "https://preview.redd.it/i-drew-hamtaro-v0-s2z6s4s8k1b81.png?width=640&crop=smart&auto=webp&s=a49725f483c66ba71330fa58529246960b094cb6";
  const SHIELD_EMOJI = "🛡️";

  const BLOCK_MESSAGES = [
    "Too slow! 🐢",
    "Missed me! 💨",
    "Can't catch me! 😝",
    "Faster! ⚡",
    "Nope! 🙅‍♂️",
    "Zoom! 🏎️",
    "Almost! 🤏",
    "Nice try! 😉",
    "Speed up! 🚀",
    "Slippery! 🧈",
    "Gotcha! ...NOT! 😂",
    "Try harder! 💪",
    "Run run run! 🏃‍♂️",
    "I'm too fast! 🌟",
  ];

  const triggerShield = () => {
    // Pick a random message
    const randomMsg =
      BLOCK_MESSAGES[Math.floor(Math.random() * BLOCK_MESSAGES.length)];
    setBlockText(randomMsg);

    setShowShield(true);

    // Clear existing timeout if any
    if (shieldTimeout) clearTimeout(shieldTimeout);

    // Hide shield after animation
    const timeout = setTimeout(() => setShowShield(false), 800);
    setShieldTimeout(timeout);
  };

  const moveNoButton = (currentX = null, currentY = null) => {
    setIsRunning(true);

    // Update the main header text with a random taunt
    const randomMsg =
      BLOCK_MESSAGES[Math.floor(Math.random() * BLOCK_MESSAGES.length)];
    setHeaderText(randomMsg);
    setBlockText(randomMsg); // Keep this for the shield effect too

    // Calculate safe bounds
    const btnWidth = 300;
    const btnHeight = 350;
    const padding = 20;

    // Get container dimensions to limit movement
    const container = document.querySelector(".main-container");
    const containerRect = container
      ? container.getBoundingClientRect()
      : {
          left: 0,
          top: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        };

    const containerLeft = containerRect.left + padding;
    const containerTop = containerRect.top + padding;
    const containerW = containerRect.width - padding * 2;
    const containerH = containerRect.height - padding * 2;

    // Default: full container range
    let targetMinX = containerLeft;
    let targetMaxX = Math.max(
      containerLeft,
      containerLeft + containerW - btnWidth,
    );
    let targetMinY = containerTop;
    let targetMaxY = Math.max(
      containerTop,
      containerTop + containerH - btnHeight,
    );

    // If we have cursor position, try to jump to the opposite side
    if (currentX !== null && currentY !== null) {
      const centerX = containerRect.left + containerRect.width / 2;
      const centerY = containerRect.top + containerRect.height / 2;

      // Determine "opposite" zones
      // If cursor is Left, go Right. If Right, go Left.
      const isLeft = currentX < centerX;
      const isTop = currentY < centerY;

      let oppositeMinX, oppositeMaxX, oppositeMinY, oppositeMaxY;

      if (isLeft) {
        // Go Right: range is [centerX, containerRight - btnWidth]
        oppositeMinX = centerX;
        oppositeMaxX = containerLeft + containerW - btnWidth;
      } else {
        // Go Left: range is [containerLeft, centerX - btnWidth]
        oppositeMinX = containerLeft;
        oppositeMaxX = centerX - btnWidth;
      }

      if (isTop) {
        // Go Bottom: range is [centerY, containerBottom - btnHeight]
        oppositeMinY = centerY;
        oppositeMaxY = containerTop + containerH - btnHeight;
      } else {
        // Go Top: range is [containerTop, centerY - btnHeight]
        oppositeMinY = containerTop;
        oppositeMaxY = centerY - btnHeight;
      }

      // Verify if these ranges are valid (width > 0). If button is too big for half screen,
      // we might get negative ranges. Only apply if valid.
      if (oppositeMaxX > oppositeMinX) {
        targetMinX = oppositeMinX;
        targetMaxX = oppositeMaxX;
      }
      if (oppositeMaxY > oppositeMinY) {
        targetMinY = oppositeMinY;
        targetMaxY = oppositeMaxY;
      }
    }

    // Generate random position within the selected bounds
    const x = targetMinX + Math.random() * (targetMaxX - targetMinX);
    const y = targetMinY + Math.random() * (targetMaxY - targetMinY);

    setNoPosition({
      position: "fixed",
      top: `${y}px`,
      left: `${x}px`,
      transition: "all 0.4s ease-in-out",
      zIndex: 50,
    });
  };

  const handleNoHover = (e) => {
    // If this is the first hover, we need to set the initial position
    // to the current position to prevent teleporting
    if (!isRunning) {
      // Set initial text to "Catch me!" style on first run
      setHeaderText("Catch me if you can! 🏃‍♂️💨");

      if (e && e.currentTarget) {
        // Get the current position relative to the viewport
        const rect = e.currentTarget.getBoundingClientRect();

        // 1. FREEZE: Set the initial fixed position to where it currently is.
        // We use 'none' for transition so it snaps instantly to the fixed position
        setNoPosition({
          position: "fixed",
          top: `${rect.top}px`,
          left: `${rect.left}px`,
          transition: "none",
          zIndex: 50,
        });

        // 2. MOVE: Wait for the freeze to render, then animate to new position
        // Pass the current mouse/element position to ensure we move FAR away
        const startX = rect.left;
        const startY = rect.top;

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            moveNoButton(startX, startY);
          });
        });
      } else {
        moveNoButton();
      }
    } else {
      // Already running, valid to use mouse position or current element position
      if (e) {
        moveNoButton(e.clientX, e.clientY);
      } else {
        moveNoButton();
      }
    }
  };

  const handleNoClick = (e) => {
    triggerShield();
    if (e) {
      moveNoButton(e.clientX, e.clientY);
    } else {
      moveNoButton();
    }
  };

  const handleYesClick = () => {
    setYesPressed(true);
    confetti({
      particleCount: 200,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="main-container">
      <div className="container">
        {/* Preload images */}
        <div style={{ display: "none" }}>
          <img src={HAMSTER_RUN} alt="preload" />
          <img src={HAMSTER_CELEBRATION} alt="preload" />
        </div>

        {yesPressed ? (
          <>
            <div
              className="gif-container"
              style={{ width: "300px", height: "300px" }}
            >
              <img src={HAMSTER_CELEBRATION} alt="Celebration Hamster" />
            </div>
            <div className="header-text">Yay!!! Happy Valentine's! 💖</div>
          </>
        ) : (
          <>
            <h1 className="header-text">Will you be my Valentine?</h1>
            <p style={{ fontSize: "1.2rem", opacity: 0.8 }}>{headerText}</p>

            <div className="hamster-grid">
              {/* YES HAMSTER */}
              <div className="hamster-card" onClick={handleYesClick}>
                <div className="hamster-image-container">
                  <img src={HAMSTER_YES} alt="Yes Hamster" />
                </div>
                <div className="hamster-label">Yes</div>
              </div>

              {/* NO HAMSTER */}
              <div
                className={`hamster-card ${showShield ? "shield-active" : ""}`}
                onClick={handleNoClick}
                onMouseEnter={handleNoHover}
                style={{
                  ...noPosition,
                }}
              >
                <div className="hamster-image-container">
                  {/* Stack images to prevent flickering when switching */}
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "100%",
                    }}
                  >
                    {/* Walking/Idle Hamster - hides when running */}
                    <img
                      src={HAMSTER_NO}
                      alt="No Hamster"
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        opacity: 1,
                        transition: "opacity 0.2s ease-in-out",
                      }}
                    />
                    {/* Running Hamster - shows when running */}
                    <img
                      src={HAMSTER_RUN}
                      alt="Running Hamster"
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        opacity: 0,
                        transition: "opacity 0.2s ease-in-out",
                      }}
                    />
                  </div>
                  <div className="shield-overlay">{SHIELD_EMOJI}</div>
                  {showShield && (
                    <div
                      className="smash-text"
                      style={{ fontSize: "1.5rem", whiteSpace: "nowrap" }}
                    >
                      {blockText}
                    </div>
                  )}
                </div>
                <div className="hamster-label">No</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
