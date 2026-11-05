import { makeCanvasTexture } from "./materials.js";

export const createCoverTexture = () =>
  makeCanvasTexture(1100, 1450, (ctx, width, height) => {
    ctx.fillStyle = "#d7ae42";
    ctx.fillRect(0, 0, width, height);
    for (let y = 0; y < height; y += 4) {
      ctx.strokeStyle = "rgba(95, 69, 18, 0.045)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    for (let x = 0; x < width; x += 4) {
      ctx.strokeStyle = "rgba(255, 247, 194, 0.05)";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(62, 77, 57, 0.74)";
    ctx.lineWidth = 5;
    ctx.strokeRect(58, 58, width - 116, height - 116);
    ctx.lineWidth = 2;
    ctx.strokeRect(78, 78, width - 156, height - 156);
    ctx.strokeStyle = "rgba(208, 164, 68, 0.8)";
    ctx.lineWidth = 2;
    ctx.strokeRect(96, 96, width - 192, height - 192);

    ctx.textAlign = "center";
    ctx.fillStyle = "#344b3e";
    ctx.font = "500 28px Georgia";
    ctx.fillText("A POP-UP COURSE IN THREE CONVERSATIONS", width / 2, 185);
    ctx.fillStyle = "rgba(52, 75, 62, 0.45)";
    ctx.font = "italic 24px Georgia";
    ctx.fillText("MORNING  •  DEPARTURES  •  A NEW SHADE", width / 2, 227);

    ctx.fillStyle = "#30483b";
    ctx.font = "500 142px Georgia";
    ctx.fillText("Everyday", width / 2, 445);
    ctx.fillStyle = "#f4e8bd";
    ctx.font = "italic 160px Georgia";
    ctx.fillText("English", width / 2, 605);

    const centerX = width / 2;
    ctx.strokeStyle = "rgba(49, 72, 59, 0.62)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, 770, 112, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(centerX, 770, 90, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#344b3e";
    ctx.font = "italic 44px Georgia";
    ctx.fillText("VOL. I", centerX, 760);
    ctx.font = "24px Georgia";
    ctx.fillText("EVERYDAY EDITIONS", centerX, 807);

    const drawLeaf = (cx, cy, scale, rotation) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotation);
      ctx.scale(scale, scale);
      ctx.fillStyle = "rgba(49, 72, 59, 0.7)";
      ctx.beginPath();
      ctx.moveTo(0, -62);
      ctx.bezierCurveTo(56, -30, 57, 32, 0, 68);
      ctx.bezierCurveTo(-57, 32, -56, -30, 0, -62);
      ctx.fill();
      ctx.strokeStyle = "rgba(235, 210, 130, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(0, 54);
      ctx.stroke();
      ctx.restore();
    };
    drawLeaf(centerX - 178, 785, 0.7, -0.65);
    drawLeaf(centerX + 178, 785, 0.7, 0.65);
    drawLeaf(centerX, 627, 0.46, 0);

    ctx.fillStyle = "rgba(48, 72, 59, 0.86)";
    ctx.font = "23px Georgia";
    ctx.fillText("OPEN THE COVER  ·  LISTEN  ·  SPEAK  ·  STEP INSIDE", centerX, 1010);

    ctx.fillStyle = "rgba(247, 236, 211, 0.8)";
    ctx.fillRect(158, 1090, width - 316, 2);
    ctx.fillStyle = "rgba(48, 72, 59, 0.72)";
    ctx.font = "italic 30px Georgia";
    ctx.fillText("Café mornings, airport departures,", centerX, 1165);
    ctx.fillText("and the quiet search for the right shade.", centerX, 1212);

    ctx.font = "21px Georgia";
    ctx.fillText("A LIVING BOOK FOR DESKTOP READERS", centerX, 1305);
    for (let index = 0; index < 1500; index += 1) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      ctx.fillStyle = `rgba(255, 250, 215, ${Math.random() * 0.035})`;
      ctx.fillRect(x, y, 1.2, 1.2);
    }
  });

export const createBookplateTexture = () =>
  makeCanvasTexture(1100, 1450, (ctx, width, height) => {
    ctx.fillStyle = "#f3e9d6";
    ctx.fillRect(0, 0, width, height);
    for (let y = 0; y < height; y += 7) {
      ctx.strokeStyle = "rgba(106, 80, 45, 0.018)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(101, 107, 77, 0.24)";
    ctx.lineWidth = 2;
    ctx.strokeRect(92, 104, width - 184, height - 208);
    ctx.strokeStyle = "rgba(185, 141, 65, 0.26)";
    ctx.lineWidth = 1;
    ctx.strokeRect(111, 123, width - 222, height - 246);

    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(105, 91, 67, 0.58)";
    ctx.font = "italic 23px Georgia";
    ctx.fillText("EX LIBRIS", 156, 188);
    ctx.strokeStyle = "rgba(104, 107, 80, 0.22)";
    ctx.beginPath();
    ctx.moveTo(156, 210);
    ctx.lineTo(430, 210);
    ctx.stroke();

    ctx.fillStyle = "rgba(103, 92, 70, 0.42)";
    ctx.font = "italic 27px Georgia";
    ctx.fillText("for a curious reader", 156, 263);

    ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(111, 110, 82, 0.15)";
    ctx.beginPath();
    ctx.arc(width / 2, height * 0.72, 70, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(width / 2, height * 0.72, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(111, 110, 82, 0.36)";
    ctx.font = "italic 38px Georgia";
    ctx.fillText("E", width / 2, height * 0.72 + 14);
    ctx.fillStyle = "rgba(111, 104, 83, 0.34)";
    ctx.font = "18px Georgia";
    ctx.fillText("EVERYDAY ENGLISH  ·  VOLUME I", width / 2, height - 158);
  });

export const createPageTexture = (scene) =>
  makeCanvasTexture(1100, 1450, (ctx, width, height) => {
    ctx.fillStyle = "#f6eddd";
    ctx.fillRect(0, 0, width, height);
    const warm = ctx.createRadialGradient(
      width * 0.45,
      height * 0.42,
      80,
      width * 0.45,
      height * 0.42,
      height * 0.78
    );
    warm.addColorStop(0, "rgba(255,255,255,0.18)");
    warm.addColorStop(1, "rgba(142, 105, 60, 0.055)");
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, width, height);
    for (let y = 0; y < height; y += 6) {
      ctx.strokeStyle = "rgba(124, 95, 56, 0.018)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(91, 99, 76, 0.13)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(74, 72, width - 148, height - 144);
    ctx.fillStyle = "rgba(116, 92, 61, 0.45)";
    ctx.font = "18px Georgia";
    ctx.fillText("EVERYDAY ENGLISH", 126, 130);
    ctx.textAlign = "right";
    ctx.fillText(scene.number, width - 126, 130);
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(114, 104, 83, 0.22)";
    ctx.font = "italic 20px Georgia";
    ctx.fillText(scene.chapter, 126, 160);
    ctx.strokeStyle = "rgba(132, 109, 77, 0.11)";
    ctx.beginPath();
    ctx.moveTo(126, 186);
    ctx.lineTo(width - 126, 186);
    ctx.stroke();
    ctx.fillStyle = "rgba(118, 107, 82, 0.32)";
    ctx.font = "17px Georgia";
    ctx.fillText("A POP-UP CONVERSATION IN ONE ACT", 126, height - 110);
    ctx.textAlign = "right";
    ctx.fillText(scene.number === "01" ? "1" : scene.number, width - 128, height - 110);
  });

export const createTurnTexture = (scene) =>
  makeCanvasTexture(1000, 1300, (ctx, width, height) => {
    ctx.fillStyle = "#f5ebd9";
    ctx.fillRect(0, 0, width, height);
    const margin = 95;
    ctx.strokeStyle = "rgba(93, 101, 77, 0.27)";
    ctx.lineWidth = 3;
    ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);
    ctx.strokeStyle = "rgba(179, 138, 64, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(margin + 20, margin + 20, width - margin * 2 - 40, height - margin * 2 - 40);
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(108, 92, 66, 0.68)";
    ctx.font = "22px Georgia";
    ctx.fillText("EVERYDAY ENGLISH", width / 2, 185);
    ctx.fillStyle = "rgba(118, 102, 78, 0.75)";
    ctx.font = "italic 37px Georgia";
    ctx.fillText(scene?.chapter ?? "A new scene", width / 2, 248);
    ctx.fillStyle = "rgba(90, 105, 78, 0.28)";
    ctx.font = "200px Georgia";
    ctx.fillText(scene?.number ?? "", width / 2, 555);
    ctx.strokeStyle = "rgba(116, 94, 63, 0.18)";
    ctx.lineWidth = 1.3;
    for (let line = 0; line < 10; line += 1) {
      const y = 708 + line * 37;
      ctx.beginPath();
      ctx.moveTo(230 + (line % 3) * 20, y);
      ctx.lineTo(width - 230 - (line % 2) * 30, y);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(128, 108, 77, 0.46)";
    ctx.font = "italic 27px Georgia";
    ctx.fillText("turn the page", width / 2, 1120);
    ctx.strokeStyle = "rgba(91, 101, 77, 0.18)";
    ctx.beginPath();
    ctx.moveTo(340, 1160);
    ctx.lineTo(width - 340, 1160);
    ctx.stroke();
  });
