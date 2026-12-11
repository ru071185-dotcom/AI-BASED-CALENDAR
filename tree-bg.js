(function() {
  // 1. Piche ke background layer ka container (Light & Clean)
  const bgContainer = document.createElement("div");
  bgContainer.id = "tree-bg-layer";
  bgContainer.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    z-index: -1;
    overflow: hidden;
    background-color: #f8fafc;
  `;

  // 2. Light & Bright Asli Tree Photo
  const treeImg = document.createElement("div");
  treeImg.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: url('https://unsplash.com');
    background-size: cover;
    background-position: center center;
    background-repeat: no-repeat;
    opacity: 0.35;
    filter: brightness(1.35) contrast(0.9);
  `;
  bgContainer.appendChild(treeImg);
  document.body.prepend(bgContainer);

  // 3. Current Mahina (Month) check karein
  const month = new Date().getMonth();
  let season = "winter"; // Abhi December hai -> Winter active

  if (month === 10 || month === 11 || month === 0 || month === 1) {
    season = "winter"; // Nov, Dec, Jan, Feb -> Leaves + Light Blue Crystal Snow
  } else if (month >= 5 && month <= 8) {
    season = "rainy";  // June - Sept -> Leaves + Rain
  } else {
    season = "summer"; // Baaki mahine -> Sirf Leaves
  }

  // 4. CSS Animations (Leaves + Light Blue Crystal Snow + Rain)
  const style = document.createElement("style");
  style.innerHTML = `
    @keyframes leafFall {
      0% { transform: translateY(-5vh) translateX(0px) rotate(0deg); opacity: 0; }
      15% { opacity: 0.85; }
      50% { transform: translateY(45vh) translateX(-40px) rotate(180deg); }
      85% { opacity: 0.8; }
      100% { transform: translateY(105vh) translateX(35px) rotate(360deg); opacity: 0; }
    }
    @keyframes crystalSnowFall {
      0% { transform: translateY(-5vh) translateX(0px) rotate(0deg); opacity: 0; }
      15% { opacity: 0.95; }
      50% { transform: translateY(50vh) translateX(30px) rotate(180deg); }
      85% { opacity: 0.9; }
      100% { transform: translateY(105vh) translateX(-25px) rotate(360deg); opacity: 0.3; }
    }
    @keyframes rainFall {
      0% { transform: translateY(-10vh) translateX(0px); opacity: 0; }
      15% { opacity: 0.75; }
      100% { transform: translateY(110vh) translateX(-25px); opacity: 0.3; }
    }
    .falling-leaf {
      position: absolute; top: -30px; pointer-events: none;
      animation: leafFall linear infinite;
    }
    .falling-crystal {
      position: absolute; top: -30px; pointer-events: none;
      filter: drop-shadow(0 0 5px rgba(125, 211, 252, 0.85));
      animation: crystalSnowFall linear infinite;
    }
    .falling-rain {
      position: absolute; top: -25px; width: 2px; height: 18px;
      background: linear-gradient(transparent, rgba(125, 211, 252, 0.85));
      border-radius: 2px; pointer-events: none;
      animation: rainFall linear infinite;
    }
  `;
  document.head.appendChild(style);

  // 5. Light Brown Leaves
  const lightBrownColors = ["#b07d4f", "#c6925e", "#9c6b3e", "#d4a373", "#a97142"];
  for (let i = 0; i < 18; i++) {
    const leaf = document.createElement("div");
    leaf.className = "falling-leaf";
    const size = Math.floor(Math.random() * 12) + 12;
    leaf.style.left = (Math.floor(Math.random() * 90) + 5) + "vw";
    leaf.style.animationDuration = (Math.random() * 6 + 7).toFixed(1) + "s";
    leaf.style.animationDelay = (Math.random() * 10).toFixed(1);
    const color = lightBrownColors[Math.floor(Math.random() * lightBrownColors.length)];

    leaf.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}"><path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z"/></svg>`;
    bgContainer.appendChild(leaf);
  }

  // 6. Winter Season -> Light Sky Blue Crystal Snowflakes (❄️)
  if (season === "winter") {
    const lightBlueShades = ["#7dd3fc", "#bae6fd", "#38bdf8", "#93c5fd"];
    for (let i = 0; i < 32; i++) {
      const crystal = document.createElement("div");
      crystal.className = "falling-crystal";
      const size = Math.floor(Math.random() * 10) + 12;
      const strokeColor = lightBlueShades[Math.floor(Math.random() * lightBlueShades.length)];
      crystal.style.left = Math.floor(Math.random() * 100) + "vw";
      crystal.style.animationDuration = (Math.random() * 5 + 6).toFixed(1) + "s";
      crystal.style.animationDelay = (Math.random() * 8).toFixed(1) + "s";

      crystal.innerHTML = `
        <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="2" x2="12" y2="22"></line>
          <line x1="2" y1="12" x2="22" y2="12"></line>
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
          <line x1="19.07" y1="4.93" x2="4.93" y2="19.07"></line>
          <polyline points="9 4 12 7 15 4"></polyline>
          <polyline points="9 20 12 17 15 20"></polyline>
          <polyline points="4 9 7 12 4 15"></polyline>
          <polyline points="20 9 17 12 20 15"></polyline>
        </svg>
      `;
      bgContainer.appendChild(crystal);
    }
  }

  // 7. Rainy Season -> Light Blue Raindrops
  if (season === "rainy") {
    for (let i = 0; i < 55; i++) {
      const rain = document.createElement("div");
      rain.className = "falling-rain";
      rain.style.left = Math.floor(Math.random() * 100) + "vw";
      rain.style.animationDuration = (Math.random() * 0.7 + 0.7).toFixed(2) + "s";
      rain.style.animationDelay = (Math.random() * 3).toFixed(1) + "s";
      bgContainer.appendChild(rain);
    }
  }
})();
