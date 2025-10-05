// Configure
let sliceNumber = 20;
let spinDuration = 8; //second
let perSpinCost = 50; //coin
let pointThresholds = 3000; //highest threshold
let bgShadowColor = "0x0000ff";
let wheelPrizes = [
  { name: "iPhone 15", probability: 1, value: 1, color: 0x990000 },
  { name: "Paper Cups", probability: 5, value: 50, color: 0x0f9000 },
  { name: "Slippers", probability: 10, value: 10, color: 0x009900 },
  { name: "Paper Cups White", probability: 5, value: 50, color: 0x377522 },
];
let NiceTryColors = "any"; //"dark" or "light" or "any"
const webhookUrl =
  "https://services.leadconnectorhq.com/hooks/xzNBCtNSdHjwZZOqHgQW/webhook-trigger/847b024c-5390-4c00-9d9e-f69eb992228d";
//URL

const secretKey = "£565lalsdflLHlher566546";

function getUrlParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    name: params.get("name") || "Hello Student",
    points: parseInt(params.get("points")) || 0,
    hash: params.get("hash"),
  };
}
function verifyParams(name, points, hash) {
  const calculated = CryptoJS.SHA256(name + points + secretKey).toString();
  return calculated === hash;
}
let { name, points, hash } = getUrlParams();
let validName = name;
let validPoints = points;
let storedTotalValidPoints = points;

const storageKey = `gamePoints_${validName}`;
const storedPoints = localStorage.getItem(storageKey);
const storedTotalPointsKey = `storedTotalPointsKey_${validName}`;
const storedTotalPoints = localStorage.getItem(storedTotalPointsKey);
if (storedPoints !== null) {
  validPoints = parseInt(storedPoints);
}
if (storedTotalPoints !== null) {
  storedTotalValidPoints = parseInt(storedTotalPoints);
}

if (!verifyParams(name, points, hash)) {
  validName = "Hello Student";
  validPoints = 0;
}

localStorage.setItem(storageKey, validPoints);
localStorage.setItem(storedTotalPointsKey, storedTotalValidPoints);

const messageBox = document.createElement("div");
messageBox.style.position = "absolute";
messageBox.style.top = "10px";
messageBox.style.left = "50%";
messageBox.style.transform = "translateX(-50%)";
messageBox.style.background = "#ffffffff";
messageBox.style.color = "#ff0000ff";
messageBox.style.padding = "10px 20px";
messageBox.style.borderRadius = "10px";
messageBox.style.fontSize = "16px";
messageBox.style.display = "none";
messageBox.style.zIndex = "999";
document.body.appendChild(messageBox);

if (!verifyParams(name, points, hash)) {
  messageBox.textContent = "⚠️ Invalid or tampered link. Points reset to 0.";
  messageBox.style.display = "block";
  setTimeout(() => {
    messageBox.style.display = "none";
  }, 4000);
}

function updatePoints(newPoints) {
  validPoints = newPoints;
  localStorage.setItem(`gamePoints_${validName}`, validPoints);
}

function saveWebhookData(entry) {
  const data = JSON.parse(
    localStorage.getItem(`webhookData${validName}`) || "[]"
  );
  data.push(entry);
  localStorage.setItem(`webhookData${validName}`, JSON.stringify(data));
}

function sendWebhook(prize = "N/A", totalSpins = 1) {
  const statusId = "webhook-status";
  let status = document.getElementById(statusId);
  if (!status) {
    status = document.createElement("div");
    status.id = statusId;
    status.style.position = "absolute";
    status.style.bottom = "10px";
    status.style.left = "50%";
    status.style.transform = "translateX(-50%)";
    status.style.background = "#4a90e2";
    status.style.color = "#fff";
    status.style.padding = "8px 15px";
    status.style.borderRadius = "10px";
    status.style.fontSize = "14px";
    document.body.appendChild(status);
  }
  status.style.display = "block";
  status.textContent = "Sending data...";

  const key = `webhookData${validName}`;
  const allPrizesData = JSON.parse(localStorage.getItem(key) || "[]");
  let allPrizes = allPrizesData.map((e) => e.prize);
  allPrizes.push(prize);
  const data = {
    name: validName,
    points: validPoints,
    prize: prize,
    total_spins: totalSpins,
    all_prizes: allPrizes,
    timestamp: new Date().toISOString(),
  };

  console.log(data);
  saveWebhookData(data);

  fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then((res) => {
      if (res.ok) status.textContent = "Data sent successfully!";
      else status.textContent = "Failed to send data!";
      setTimeout(() => {
        status.textContent = "";
        status.style.display = "none";
      }, 3000);
    })
    .catch((err) => {
      status.textContent = "Error sending data!";
      console.error(err);
      setTimeout(() => {
        status.textContent = "";
        status.style.display = "none";
      }, 3000);
    });
}

function onSpin() {
  updatePoints(validPoints - perSpinCost);
}

function onWin(prize, total_spins) {
  sendWebhook(prize, total_spins, [prize]);
  console.log(total_spins);
}

class Game extends Phaser.Scene {
  constructor() {
    super({
      key: "Game",
      physics: {
        default: "arcade",
        arcade: {
          debug: false,
        },
      },
    });

    this.configure();
    this.gameConfig();
  }
  gameConfig() {
    this.playerName = name;
    this.assignedTotalPoints = storedTotalValidPoints;
    this.playerPoint = validPoints;
    this.totalSpins = 0;
    this.segments = null;
  }
  configure() {
    this.screen = "home";
    this.soundOn = true;
  }

  preload() {
    this.load.setBaseURL("assets");
    this.load.image("wheel", "spin/wheel.png");
    this.load.image("logo", "spin/logo.png");
    this.load.image("spark", "spin/spark.png");
    for (let i = 0; i < wheelPrizes.length; i++) {
      this.load.image(
        `${wheelPrizes[i].name}`,
        `spin/${wheelPrizes[i].name}.png`
      );
    }

    this.load.plugin(
      "rexroundrectangleplugin",
      "plugins/rexroundrectangleplugin.min.js",
      true
    );
    this.load.image("UIBackground", "spin/bg.png");
    this.load.image("home", "UI/home-icon.png");
    this.load.image("close", "UI/close.png");
    this.load.image("infoIcon", "UI/info-icon.png");
    this.load.image("soundOn", "UI/soundon-button.png");
    this.load.image("soundOff", "UI/soundoff-button.png");

    this.load.audio("spinning", "sounds/spinning.mp3");
    this.load.audio("bgaudio", "sounds/bgaudio.mp3");
    this.load.audio("congrats", "sounds/congrats.mp3");
    this.load.audio("lost", "sounds/lose-sound.mp3");
  }

  create() {
    this.scoreText2 = this.add
      .text(400, 200, this.score, {
        fontFamily: "MyLocalFont",
        stroke: "#000000",
        fontSize: "100px",
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(-2)
      .setVisible(false);
    this.canJump = true;
    this.addUI();
  }

  addUI() {
    this.screenRatio = 2.3;
    if (this.screen === "home") {
      this.addHomeUI();
    } else if (this.screen === "info") {
      this.addInfoUI();
    }
  }
  addHomeUI() {
    this.addSounds();

    this.UIBackground = this.add
      .image(350, 625, "UIBackground")
      .setScale(1)
      .setAlpha(0.7);

    this.bgBlue = this.add
      .rectangle(350, 600, 800, 1250, bgShadowColor)
      .setOrigin(0.5, 0.5)
      .setAlpha(0.3);

    if (this.soundOn) {
      this.bgaudioSound.play();
    }

    this.soundIcon = this.add
      .image(580, 57, this.soundOn ? "soundOn" : "soundOff")
      .setScale(0.37)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0)
      .setDepth(Infinity);
    this.soundIcon.on("pointerdown", () => {
      this.tweens.add({
        targets: this.soundIcon,
        scale: 0.3,
        duration: 100,

        onComplete: () => {
          this.tweens.add({
            targets: this.soundIcon,
            scale: 0.4,
            duration: 100,

            onComplete: () => {
              if (this.soundOn) {
                this.sound.stopAll();
                this.soundOn = false;

                this.soundIcon.setTexture("soundOff");
              } else {
                this.soundOn = true;
                this.bgaudioSound.play();
                this.soundIcon.setTexture("soundOn");
              }
            },
          });
        },
      });
    });

    this.infoIcon = this.add
      .image(650, 55, "infoIcon")
      .setScale(0.4)
      .setInteractive({ useHandCursor: true });

    this.infoIcon.on("pointerdown", () => {
      this.tweens.add({
        targets: this.infoIcon,
        scale: 0.5,
        duration: 100,

        onComplete: () => {
          this.tweens.add({
            targets: this.infoIcon,
            scale: 0.4,
            duration: 100,

            onComplete: () => {
              if (!this.spinning) {
                this.screen = "info";

                this.scene.restart();
              }
            },
          });
        },
      });
    });

    this.logo = this.add.image(200, 80, "logo").setScale(0.03);
    this.titleText = this.add
      .text(380, 80, "Spin the Wheel\n& Win Prizes!", {
        fontFamily: "RakeslyRG",
        fontSize: "40px",
        color: "#e1e1e1ff",
        align: "center",
      })
      .setOrigin(0.5);

    this.playerInfoBox = this.add.graphics();
    this.playerInfoBox.fillStyle(0xaaaaaa, 1);
    this.playerInfoBox.fillRoundedRect(50, 160, 600, 120, 20);
    this.playerInfoBox.setAlpha(0.6);

    this.playerNameTitle = this.add
      .text(150, 185, "Player", {
        fontFamily: "RakeslyRG",
        fontSize: "25px",
        color: "#001bebff",
        align: "center",
      })
      .setOrigin(0.5);

    this.playerNameText = this.add
      .text(80, 185 + 50, this.playerName, {
        fontFamily: "RakeslyRG",
        fontSize: "40px",
        color: "#f08801ff",
        align: "center",
      })
      .setOrigin(0, 0.5);

    this.playerPointTitle = this.add
      .text(550, 185, "Points", {
        fontFamily: "RakeslyRG",
        fontSize: "25px",
        color: "#001bebff",
        align: "center",
      })
      .setOrigin(0.5);

    this.playerPointText = this.add
      .text(550, 185 + 50, this.playerPoint, {
        fontFamily: "RakeslyRG",
        fontSize: "40px",
        color: "#f08801ff",
        align: "center",
      })
      .setOrigin(0.5);

    //Wheel
    const wheel = this.createWheel(this, 350, 600, 257);
    this.wheelCover = this.add
      .image(350, 600, "wheel")
      .setScale(0.4)
      .setAlpha(1);

    this.SpinBtnBox = this.add
      .rexRoundRectangle(350, 940, 450, 100, 50, 0xc97b00)
      .setDepth(5)
      .setInteractive({ useHandCursor: true });

    this.SpinBtn = this.add
      .text(350, 940, "SPIN" + ` (${perSpinCost} Points)`, {
        fontFamily: "RakeslyRG",
        fontSize: "32px",
        color: "#fff",
        align: "center",
      })
      .setOrigin(0.5)
      .setDepth(6);

    this.SpinBtnBox.on("pointerdown", () => {
      this.spinPressed(this.SpinBtn, this.SpinBtnBox, wheel);
    });

    // Result Box
    this.createResultsBox();
  }

  createWheel(scene, x, y, radius) {
    this.segments = wheelPrizes;
    let totalProbability = wheelPrizes.reduce(
      (sum, prize) => sum + prize.probability,
      0
    );
    let niceTryProbability =
      (100 - totalProbability) / (20 - wheelPrizes.length);

    for (let i = 0; i < sliceNumber - wheelPrizes.length; i++) {
      this.segments = [
        ...this.segments,
        {
          name: "Nice try",
          probability: niceTryProbability,
          color: this.getRandomDarkColor(),
        },
      ];
    }

    this.segments.sort(() => Math.random() - 0.5);

    const wheelContainer = scene.add.container(x, y);
    const gfx = scene.add.graphics();
    wheelContainer.add(gfx);
    const thickness = radius * 0.8;
    const innerRadius = radius - thickness;
    const sepColor = 0x22222f;
    const outerStroke = 6;
    const total = this.segments.length;
    const degPer = 360 / total;
    for (let i = 0; i < total; i++) {
      const seg = this.segments[i] || {};
      const startAngle = Phaser.Math.DegToRad(-90 + i * degPer);
      const endAngle = Phaser.Math.DegToRad(-90 + (i + 1) * degPer);
      const midAngle = (startAngle + endAngle) / 2;
      const color =
        seg.color !== undefined
          ? seg.color
          : Phaser.Display.Color.HSLColorToRGB(i / total, 0.65, 0.55).color;
      const path = new Phaser.Curves.Path();
      const pointsOuter = 64;
      const outerPoints = [];
      for (let p = 0; p <= pointsOuter; p++) {
        const t = p / pointsOuter;
        const a = Phaser.Math.Interpolation.Linear([startAngle, endAngle], t);
        outerPoints.push({ x: Math.cos(a) * radius, y: Math.sin(a) * radius });
      }
      const innerPoints = [];
      const pointsInner = 64;
      for (let p = 0; p <= pointsInner; p++) {
        const t = p / pointsInner;
        const a = Phaser.Math.Interpolation.Linear([endAngle, startAngle], t);
        innerPoints.push({
          x: Math.cos(a) * innerRadius,
          y: Math.sin(a) * innerRadius,
        });
      }
      gfx.fillStyle(color, 1);
      gfx.beginPath();
      gfx.moveTo(outerPoints[0].x, outerPoints[0].y);
      for (let p = 1; p < outerPoints.length; p++)
        gfx.lineTo(outerPoints[p].x, outerPoints[p].y);
      for (let p = 0; p < innerPoints.length; p++)
        gfx.lineTo(innerPoints[p].x, innerPoints[p].y);
      gfx.closePath();
      gfx.fillPath();
      gfx.lineStyle(outerStroke, sepColor, 1);
      gfx.beginPath();
      gfx.moveTo(outerPoints[0].x, outerPoints[0].y);
      for (let p = 1; p < outerPoints.length; p++)
        gfx.lineTo(outerPoints[p].x, outerPoints[p].y);
      for (let p = 0; p < innerPoints.length; p++)
        gfx.lineTo(innerPoints[p].x, innerPoints[p].y);
      gfx.closePath();
      gfx.strokePath();

      const labelRadius = innerRadius + (radius - innerRadius) * 0.65;
      const labelX = Math.cos(midAngle) * labelRadius;
      const labelY = Math.sin(midAngle) * labelRadius;
      const name = seg.name || `Item ${i + 1}`;
      const text = scene.add
        .text(labelX, labelY, name, {
          fontFamily: "RakeslyRG",
          fontSize: Math.max(14, Math.round(radius * 0.08)),
          align: "center",
          color: "#ffffff",
        })
        .setOrigin(0.5);
      text.rotation = midAngle; // Phaser.Math.DegToRad(90);
      wheelContainer.add(text);
    }

    const centerCircle = scene.add.graphics();
    centerCircle.fillStyle(sepColor, 1);
    centerCircle.fillCircle(0, 0, innerRadius * 0.3);
    wheelContainer.add(centerCircle);

    return wheelContainer;
  }
  getRandomDarkColor() {
    if (NiceTryColors == "light") {
      let r = Math.floor(Math.random() * 255);
      let g = Math.floor(Math.random() * 255);
      let b = Math.floor(Math.random() * 255);
      return (r << 16) + (g << 8) + b;
    } else if (NiceTryColors == "dark") {
      let r = Math.floor(Math.random() * 128);
      let g = Math.floor(Math.random() * 128);
      let b = Math.floor(Math.random() * 128);
      return (r << 16) + (g << 8) + b;
    } else {
      let r = 230;
      let g = 230;
      let b = 230;
      do {
        r = Math.floor(Math.random() * 255);
        g = Math.floor(Math.random() * 255);
        b = Math.floor(Math.random() * 255);
      } while (r > 100 && g > 100 && b > 100);
      return (r << 16) + (g << 8) + b;
    }
  }
  createResultsBox() {
    this.resultsContainer = this.add.container(0, 0);
    let totalItems = wheelPrizes.length;
    let visibleCount = 3;
    let itemSpacing = 200;

    for (let i = 0; i < totalItems; i++) {
      let box = this.add.graphics();
      box.fillStyle(0x87aefb, 1);
      box.fillRoundedRect(410 + itemSpacing * i - 350, 1020, 180, 170, 10);
      box.setAlpha(0.6);

      let img = this.add
        .image(500 + itemSpacing * i - 350, 1030 + 60, `${wheelPrizes[i].name}`)
        .setScale(0.5)
        .setOrigin(0.5, 0.5)
        .setAlpha(1);

      let itemName = this.add
        .text(
          500 + itemSpacing * i - 350,
          1020 + 60 + 85,
          `${wheelPrizes[i].value}${wheelPrizes[i].name}`,
          {
            fontFamily: "RakeslyRG",
            fontSize: "25px",
            color: "#ffffff",
            // fontStyle: "bold",
          }
        )
        .setOrigin(0.5);

      this.resultsContainer.add([box, img, itemName]);
    }

    let maskShape = this.add.graphics();
    maskShape.fillRect(60, 950, 600, 250);
    let mask = maskShape.createGeometryMask();
    this.resultsContainer.setMask(mask);

    let maxScroll = -(totalItems - visibleCount) * itemSpacing;
    let dragging = false;
    let dragStartX = 0;
    let containerStartX = 0;
    let velocity = 0;

    let resultsContainerBG = this.add.rectangle(
      0,
      1020,
      1200,
      200,
      0x000000,
      0
    ); // alpha 0 = invisible
    resultsContainerBG.setOrigin(0);
    this.resultsContainer.add(resultsContainerBG);
    resultsContainerBG.setInteractive({ useHandCursor: true });

    resultsContainerBG.on("pointerdown", (pointer) => {
      dragging = true;
      dragStartX = pointer.x;
      containerStartX = this.resultsContainer.x;
      velocity = 0;
    });

    resultsContainerBG.on("pointermove", (pointer) => {
      if (!dragging) return;
      let dx = pointer.x - dragStartX;
      this.resultsContainer.x = Phaser.Math.Clamp(
        containerStartX + dx,
        maxScroll,
        0
      );
      velocity = dx;
    });

    resultsContainerBG.on("pointerup", () => {
      dragging = false;
      this.tweens.add({
        targets: this.resultsContainer,
        x: Phaser.Math.Clamp(
          this.resultsContainer.x + velocity * 2,
          maxScroll,
          0
        ),
        duration: 200,
        ease: "Cubic.easeOut",
      });
    });

    // Right arrow
    let arrowRight = this.add
      .text(650, 1105, ">", {
        fontFamily: "RakeslyRG",
        fontSize: "50px",
        color: "#ffffff",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScale(1, 2);

    let arrowLeft = this.add
      .text(50, 1105, "<", {
        fontFamily: "RakeslyRG",
        fontSize: "50px",
        color: "#ffffff",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScale(1, 2);

    arrowLeft.setVisible(false);

    this.time.addEvent({
      delay: 100,
      loop: true,
      callback: () => {
        arrowLeft.setVisible(this.resultsContainer.x < 0);
        arrowRight.setVisible(this.resultsContainer.x > maxScroll);
      },
    });

    // Optional: click arrows to scroll
    arrowRight.setInteractive({ useHandCursor: true });
    arrowLeft.setInteractive({ useHandCursor: true });

    arrowRight.on("pointerdown", () => {
      let newX = Phaser.Math.Clamp(
        this.resultsContainer.x - itemSpacing,
        maxScroll,
        0
      );
      this.tweens.add({
        targets: this.resultsContainer,
        x: newX,
        duration: 500,
        ease: "Cubic.easeOut",
      });
    });

    arrowLeft.on("pointerdown", () => {
      let newX = Phaser.Math.Clamp(
        this.resultsContainer.x + itemSpacing,
        maxScroll,
        0
      );
      this.tweens.add({
        targets: this.resultsContainer,
        x: newX,
        duration: 500,
        ease: "Cubic.easeOut",
      });
    });
  }

  spinPressed(a, b, wheel) {
    if (!this.spinning) {
      if (this.playerPoint >= perSpinCost) {
        this.spinning = true;
        if (this.soundOn) {
          setTimeout(() => {
            this.spinningSound.play();
          }, 100);
        }
        onSpin();

        let startPoints = this.playerPoint;
        let endPoints = this.playerPoint - perSpinCost;
        let obj = { points: startPoints };
        this.tweens.add({
          targets: obj,
          points: endPoints,
          duration: 500, // half a second
          ease: "sine.easeOut",
          onUpdate: () => {
            this.playerPointText.setText(Math.floor(obj.points));
          },
        });
        this.playerPoint = endPoints;

        this.tweens.add({
          targets: [b, a],
          scale: 0.85,
          duration: 100,

          onComplete: () => {
            this.tweens.add({
              targets: [b, a],
              scale: 1,
              duration: 100,

              onComplete: () => {
                this.spinWheel(
                  this,
                  wheel,
                  this.segments,
                  spinDuration,
                  (result) => {
                    console.log(result);
                    setTimeout(() => {
                      this.showResult(result);
                    }, 1000);
                  }
                );
              },
            });
          },
        });
      } else {
        let message = `You don't have enough Points.\n ${perSpinCost} points is required to spin\nGet points and try again.`;
        this.showInsufficientFunds(message);
      }
    }
  }

  spinWheel(scene, wheelContainer, wheelPrizes, duration, onComplete) {
    let totalProbability = wheelPrizes.reduce(
      (sum, p) => sum + p.probability,
      0
    );
    let rand = Math.random() * totalProbability;

    let cumulative = 0;
    let chosenIndex = 0;
    for (let i = 0; i < wheelPrizes.length; i++) {
      cumulative += wheelPrizes[i].probability;
      if (rand <= cumulative) {
        chosenIndex = i;
        break;
      }
    }

    let segments = wheelPrizes.length;
    let degPer = 360 / segments;
    let stopAngle = 360 - (chosenIndex * degPer + degPer / 2);

    let extraSpins = 6 * 360;
    let finalAngle = stopAngle + extraSpins;

    scene.tweens.add({
      targets: wheelContainer,
      angle: finalAngle,
      duration: duration * 1000,
      ease: "Sine.easeOut",
      onComplete: () => {
        if (onComplete) onComplete(wheelPrizes[chosenIndex]);
      },
    });
  }
  showInsufficientFunds(text) {
    if (!this.insufficientFundNotificationOn) {
      this.insufficientFundNotificationOn = true;

      const width = 600;
      const height = 300;
      const radius = 30;
      const x = 350;
      const y = 550;

      let container = this.add.container(x, y).setAlpha(0).setScale(0);

      let bg = this.add.graphics();
      bg.fillStyle(0x22226f, 0.95);
      bg.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
      bg.lineStyle(4, 0xff4c4c, 1);
      bg.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);

      let message = this.add
        .text(0, 0, text, {
          fontFamily: "Arial",
          fontSize: "32px",
          color: "#ff4c4c",
          align: "center",
          lineSpacing: 8,
          fontStyle: "bold",
        })
        .setOrigin(0.5);

      let closeBtn = this.add
        .image(width / 2 - 45, -height / 2 + 45, "close")
        .setOrigin(0.5)
        .setScale(0.7)
        .setInteractive({ useHandCursor: true });

      closeBtn.on("pointerover", () => closeBtn.setScale(0.8));
      closeBtn.on("pointerout", () => closeBtn.setScale(0.7));
      closeBtn.on("pointerdown", () => {
        this.tweens.add({
          targets: container,
          alpha: 0,
          scale: 0,
          duration: 600,
          ease: "Cubic.easeIn",
          onComplete: () => {
            container.destroy();
            this.insufficientFundNotificationOn = false;
            this.spinning = false;
          },
        });
      });

      container.add([bg, message, closeBtn]);
      container.setDepth(10);

      this.tweens.add({
        targets: container,
        alpha: 1,
        scale: 1,
        duration: 600,
        ease: "Back.easeOut",
        onComplete: () => {
          this.time.delayedCall(3000, () => {
            this.tweens.add({
              targets: container,
              alpha: 0,
              scale: 0,
              duration: 600,
              ease: "Cubic.easeIn",
              onComplete: () => {
                if (this.insufficientFundNotificationOn) {
                  container.destroy();
                  this.spinning = false;
                  this.insufficientFundNotificationOn = false;
                }
              },
            });
          });
        },
      });
    }
  }

  showResult(result) {
    if (result.name == "Nice try") {
      if (Math.random() * 10 > 5) {
        if (this.soundOn) {
          this.lostSound.play();
        }
        this.showInsufficientFunds("Nice Try.\nLet's Spin Again.");
      } else {
        if (this.soundOn) {
          this.lostSound.play();
        }
        this.showInsufficientFunds("No Win.\nTry Again.");
      }
    } else {
      this.showWinMessage(result);
      if (this.soundOn) {
        this.congratsSound.play();
      }
    }
  }

  showWinMessage(result) {
    const width = 600;
    const height = 400;
    const radius = 30;
    const x = 50;
    const y = 350;

    let container = this.add.container(x, y).setAlpha(0).setScale(0);

    let bg = this.add.graphics();
    bg.fillStyle(0x226f22, 0.95);
    bg.fillRoundedRect(0, 20, width, height, radius);
    bg.lineStyle(4, 0x4cff4c, 1);
    bg.strokeRoundedRect(0, 20, width, height, radius);

    let won = this.add
      .text(300, 70, "YOU WIN!!!", {
        fontFamily: "RakeslyRG",
        fontSize: "50px",
        color: "#ffffff",
        // fontStyle: "bold",
      })
      .setOrigin(0.5);

    let img = this.add
      .image(300, 180, result.name)
      .setScale(0.5)
      .setOrigin(0.5, 0.5)
      .setAlpha(1);

    let itemName = this.add
      .text(300, 280, `${result.value}${result.name}`, {
        fontFamily: "RakeslyRG",
        fontSize: "35px",
        color: "#ffffff",
        // fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.sendPrize = `${result.value} ${result.name}`;
    this.totalSpins =
      (this.assignedTotalPoints - this.playerPoint) / perSpinCost;
    onWin(this.sendPrize, this.totalSpins);

    let claimBtn = this.add
      .rexRoundRectangle(300, 350, 150, 60, 5)
      .setStrokeStyle(3, 0xffffff) // width, color
      .setFillStyle(0xf08801) // no fill
      .setDepth(5)
      .setInteractive({ useHandCursor: true });

    let claimBtn2 = this.add
      .text(300, 350, "Claim Prize", {
        fontFamily: "RakeslyRG",
        fontSize: "32px",
        color: "#fff",
        align: "center",
      })
      .setOrigin(0.5)
      .setDepth(6);

    claimBtn.on("pointerover", () => claimBtn.setScale(1.1));
    claimBtn.on("pointerout", () => claimBtn.setScale(1));

    container.add([bg, claimBtn, claimBtn2, won, img, itemName]);
    container.setDepth(10);
    claimBtn.on("pointerdown", () => {
      this.fireworksTween.destroy();
      this.fireworkTimer.destroy();
      container.destroy();
      this.spinning = false;
    });
    this.tweens.add({
      targets: container,
      alpha: 1,
      scale: 1,
      duration: 600,
      ease: "Back.easeOut",
    });
    container.setDepth(10);

    this.particles = this.add.particles("spark");
    this.particles.setDepth(9);
    this.fireworksTween = this.time.addEvent({
      delay: 600,
      loop: true,
      callback: () => {
        let randX = Phaser.Math.Between(100, 600);
        let randY = Phaser.Math.Between(350, 750);
        this.firework.call(this, randX, randY);
      },
    });
  }
  firework(x, y) {
    let width = 600;
    let height = 450;
    if (!this.fireworks) {
      this.fireworks = this.add.particles(0, 0, "spark", {
        angle: { min: 0, max: 360 },
        speed: { min: 130, max: 220 },
        lifespan: { min: 1000, max: 1500 },
        gravityY: 200,
        scale: { start: 0, end: 0.2 },
        blendMode: "ADD",
        emitting: false,
      });
      this.fireworks.setDepth(5);
    }

    const popupCenterX = 50 + width / 2;
    const popupCenterY = 230 + 20 + height / 2;

    if (this.fireworkTimer) {
      this.fireworkTimer.remove();
      this.fireworkTimer = null;
    }

    this.fireworkTimer = this.time.addEvent({
      delay: 450,
      loop: true,
      callback: () => {
        const rx = popupCenterX + Phaser.Math.Between(-width / 3, width / 3);
        const ry = popupCenterY + Phaser.Math.Between(-height / 3, height / 3);
        this.fireworks.explode(Phaser.Math.Between(12, 28), rx, ry);
      },
      callbackScope: this,
    });
  }

  addInfoUI() {
    this.UIBackground = this.add.rectangle(350, 600, 800, 1200, 0xffffff);

    this.homeIcon = this.add
      .image(640, 55, "home")
      .setScale(0.4)
      .setInteractive();

    this.homeIcon.on("pointerdown", () => {
      this.tweens.add({
        targets: this.homeIcon,
        scale: 0.4,
        duration: 100,
        onComplete: () => {
          this.tweens.add({
            targets: this.homeIcon,
            scale: 0.5,
            duration: 100,
            onComplete: () => {
              this.screen = "home";
              this.scene.restart();
            },
          });
        },
      });
    });

    this.infoTitle = this.add
      .text(350, 70, "Won Prizes", {
        fontFamily: "RakeslyRG",
        fontSize: "40px",
        color: "#000",
        align: "center",
        stroke: "#000",
        strokeThickness: 1,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(Infinity);

    // ===== Webhook Table =====
    const webhookData = JSON.parse(
      localStorage.getItem(`webhookData${validName}`) || "[]"
    );

    let tableY = 120; // starting Y position
    const tableX = 20; // starting X position
    const rowHeight = 50;
    const rowWidth = 160;

    // Table headers
    const headers = ["Name", "Points", "Prize", "Timestamp"];
    headers.forEach((header, i) => {
      this.add
        .text(tableX + i * rowWidth, tableY, header, {
          fontFamily: "RakeslyRG",
          fontSize: "25px",
          color: "#f20071",
          align: "left",
        })
        .setOrigin(0, 0.5)
        .setScrollFactor(0)
        .setDepth(Infinity);
    });

    tableY += rowHeight;

    // Table rows
    webhookData.forEach((entry) => {
      const values = [entry.name, entry.points, entry.prize, entry.timestamp];
      values.forEach((val, i) => {
        let align = 0;
        if (i == 2) {
          align = 0.3;
        }
        this.add
          .text(tableX + i * rowWidth, tableY, val, {
            fontFamily: "RakeslyRG",
            fontSize: "20px",
            color: "#000",
            align: "center",
          })
          .setOrigin(align, 0.5)
          .setScrollFactor(0)
          .setDepth(Infinity);
      });
      tableY += rowHeight;
    });
  }
  addSounds() {
    this.spinningSound = this.sound.add("spinning");

    this.bgaudioSound = this.sound.add("bgaudio");
    this.bgaudioSound.setVolume(0.05);
    this.bgaudioSound.play({
      loop: true,
    });

    this.lostSound = this.sound.add("lost");
    this.lostSound.setVolume(0.1);
    this.congratsSound = this.sound.add("congrats");
    this.congratsSound.setVolume(0.2);
  }

  update() {}
}

const game = new Phaser.Game({
  parent: "game",
  type: Phaser.AUTO,
  width: 700,
  height: 1250,
  border: 2,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  dom: {
    createContainer: true,
  },
  input: {
    activePointers: 3,
  },
  scene: [Game],
});

window.oncontextmenu = (event) => {
  event.preventDefault();
};

console.warn = () => {
  return false;
};
