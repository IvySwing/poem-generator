const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const text = document.getElementById("text");
const btn = document.getElementById("btn");
const poem = document.getElementById("poem");
const create = document.getElementById("create");

const circles = [
  { x: 50, y: 200, x_speed: 0.7, y_speed: 0.4, selected: false, text: "" },
  { x: 40, y: 300, x_speed: 1.0, y_speed: 0.6, selected: false, text: "" },
  { x: 30, y: 100, x_speed: 0.5, y_speed: 0.8, selected: false, text: "" },
];

const radius = 30;
const fontSize = 16;
const fontName = "Arial";

function drawCircle(circle) {
  ctx.beginPath();
  ctx.arc(circle.x, circle.y, radius, 0, Math.PI * 2);
  const gradient = ctx.createRadialGradient(
    circle.x,
    circle.y,
    0,
    circle.x,
    circle.y,
    radius,
  );
  gradient.addColorStop(0, "rgba(255, 255, 255, 0.1)");
  gradient.addColorStop(1, "rgba(180, 200, 220, 0.15)");
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = "rgba(160, 190, 210, 0.8)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(circle.x, circle.y, radius - 4, Math.PI, Math.PI * 1.25);
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
  ctx.lineWidth = 3;
  ctx.stroke();

  let currentSize = fontSize;
  ctx.font = `${currentSize}px ${fontName}`;
  let width = ctx.measureText(circle.text).width;

  while (currentSize > 12 && width > 50) {
    currentSize--;
    ctx.font = `${currentSize}px ${fontName}`;
    width = ctx.measureText(circle.text).width;
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.globalAlpha = 1.0;
  ctx.fillStyle = "black";

  if (width > 50) {
    let word = circle.text;
    let mid = Math.floor(word.length / 2);
    let firstPart = word.slice(0, mid);
    let secondPart = word.slice(mid);

    ctx.fillText(firstPart, circle.x, circle.y - 7);
    ctx.fillText(secondPart, circle.x, circle.y + 7);
  } else {
    ctx.fillText(circle.text, circle.x, circle.y);
  }

  if (circle.selected === true) {
    ctx.beginPath();
    ctx.arc(circle.x, circle.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

function addCircle() {
  circles.push({
    x: Math.random() * (canvas.width - radius * 2) + radius,
    y: Math.random() * (canvas.height - radius * 2) + radius,
    x_speed: 0.9,
    y_speed: 0.9,
    selected: false,
    text: "",
  });
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  circles.forEach((item) => {
    drawCircle(item);

    if (item.selected === false) {
      item.x += item.x_speed;
      item.y += item.y_speed;

      if (item.x > canvas.width - radius || item.x < radius) {
        item.x_speed = -item.x_speed;
      }

      if (item.y > canvas.height - radius || item.y < radius) {
        item.y_speed = -item.y_speed;
      }
    }
  });

  requestAnimationFrame(animate);
}

animate();

function createPoem() {
  let txt = circles.filter((item) => item.text !== "");
  let wds = txt.map((item) => item.text);

  if (wds.length === 0) {
    poem.textContent =
      "Select a bubble and add a word to start creating your poem";
    return;
  }

  for (let i = wds.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [wds[i], wds[j]] = [wds[j], wds[i]];
  }

  let index = 0;
  let max = 3;
  let min = 1;
  let result = [];
  while (index < wds.length) {
    let linelength = Math.floor(Math.random() * (max - min + 1)) + min;
    let line = wds.slice(index, index + linelength);
    result.push(line.join(" "));
    index += linelength;
  }
  poem.textContent = result.join("\n");
}

canvas.addEventListener("click", (event) => {
  const scaleX = canvas.width / canvas.clientWidth;
  const scaleY = canvas.height / canvas.clientHeight;

  const mouseX = event.offsetX * scaleX;
  const mouseY = event.offsetY * scaleY;

  let found = circles.find((item) => {
    let diffX = mouseX - item.x;
    let diffY = mouseY - item.y;
    let distance = Math.hypot(diffX, diffY);

    return distance <= radius;
  });

  let alreadySelected = circles.some((item) => item.selected === true);
  if (alreadySelected === true) return;

  if (found) {
    circles.forEach((item) => {
      if (item === found) {
        item.selected = true;
      } else {
        item.selected = false;
      }
    });
  }
});

btn.addEventListener("click", () => {
  addCircle();
});

create.addEventListener("click", () => {
  createPoem();
});

text.addEventListener("keydown", (event) => {
  const key = event.key;
  if (key === "Enter" && text.value.trim() !== "") {
    let txt = circles.find((item) => item.selected === true);
    if (txt) {
      txt.text = text.value.trim();
      text.value = "";
      txt.selected = false;
    }
  }
});
