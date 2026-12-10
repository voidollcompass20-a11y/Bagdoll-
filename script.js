const wheel = document.getElementById('wheel');
const balanceEl = document.getElementById('balance');
const resultEl = document.getElementById('result');
const spinBtn = document.getElementById('spinBtn');
const betBtns = document.querySelectorAll('.bet-btn');
const numberSelection = document.getElementById('numberSelection');
const numbersGrid = document.querySelector('.numbers-grid');
const overlay = document.getElementById('overlay');

let balance = 1000;
const betAmount = 100;

let currentBetType = 'red';
let selectedNumber = 0;

// Параметры колеса
const sectors = 10;
const degreesPerSector = 360 / sectors;
let currentRotation = 0;
let isSpinning = false;

// Цвета секторов (чередование)
const sectorColors = ['#d40000', '#000000', '#d40000', '#000000', '#d40000', '#000000', '#d40000', '#000000', '#d40000', '#000000'];

// Построение колеса
function buildWheel() {
  // 1. Рисуем фон (сектора)
  let gradient = 'conic-gradient(';
  for (let i = 0; i < sectors; i++) {
    const startAngle = i * degreesPerSector;
    const endAngle = (i + 1) * degreesPerSector;
    gradient += `${sectorColors[i]} ${startAngle}deg ${endAngle}deg, `;
  }
  gradient = gradient.slice(0, -2) + ')';
  wheel.style.background = gradient;
  
  // 2. Расставляем цифры
  const radius = 85; // Радиус от центра до цифры (для колеса 250px)
  
  for (let i = 0; i < sectors; i++) {
    const numEl = document.createElement('div');
    numEl.classList.add('wheel-number');
    numEl.textContent = i;
    
    // Угол для текущего сектора (середина сектора)
    const angle = (i * degreesPerSector) + (degreesPerSector / 2);
    const rad = angle * Math.PI / 180;
    
    // Вычисляем координаты (0 градусов - это вверх)
    const x = 125 + radius * Math.sin(rad); // 125 - это половина ширины колеса
    const y = 125 - radius * Math.cos(rad);
    
    numEl.style.left = `${x}px`;
    numEl.style.top = `${y}px`;
    // Центрируем цифру и поворачиваем её по направлению к центру
    numEl.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    
    wheel.appendChild(numEl);
  }
}

buildWheel();

// Генерация кнопок чисел 0-9
for (let i = 0; i < 10; i++) {
  const btn = document.createElement('button');
  btn.classList.add('num-btn');
  btn.textContent = i;
  btn.addEventListener('click', () => {
    document.querySelectorAll('.num-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedNumber = i;
  });
  numbersGrid.appendChild(btn);
}

// Выбор типа ставки
betBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    if (isSpinning) return;
    betBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentBetType = btn.dataset.bet;
    
    if (currentBetType === 'number') {
      numberSelection.classList.remove('hidden');
    } else {
      numberSelection.classList.add('hidden');
    }
  });
});

// Логика вращения
spinBtn.addEventListener('click', () => {
  if (isSpinning) return;
  
  if (balance < betAmount) {
    overlay.classList.remove('hidden');
    return;
  }

  isSpinning = true;
  spinBtn.disabled = true;
  balance -= betAmount;
  balanceEl.textContent = balance;
  resultEl.textContent = "Крутим...";
  resultEl.style.color = "#fff";

  // Случайно выбираем выигрышный сектор (0-9)
  const winningSector = Math.floor(Math.random() * sectors);
  
  // Вычисляем угол, на который нужно повернуть
  const sectorAngle = winningSector * degreesPerSector;
  // Небольшое случайное смещение, чтобы не останавливалось ровно на границе
  const randomOffset = Math.random() * (degreesPerSector - 15) + 7.5;
  
  // Находим целевой угол
  const targetAngle = 360 - sectorAngle - randomOffset;
  
  // Добавляем 4 полных оборота
  const spins = 4;
  const totalRotation = currentRotation + (spins * 360) + targetAngle;
  
  currentRotation = totalRotation;
  wheel.style.transform = `rotate(${totalRotation}deg)`;

  // Ждем окончания анимации (4 секунды)
  setTimeout(() => {
    checkWin(winningSector);
    isSpinning = false;
    spinBtn.disabled = false;
  }, 4100);
});

function checkWin(winningSector) {
  const isRed = sectorColors[winningSector] === '#d40000';
  const isBlack = sectorColors[winningSector] === '#000000';
  
  let win = false;
  let multiplier = 0;
  let message = `Выпало ${winningSector} (${isRed ? 'Красное' : 'Черное'}). `;

  if (currentBetType === 'red' && isRed) {
    win = true;
    multiplier = 2;
  } else if (currentBetType === 'black' && isBlack) {
    win = true;
    multiplier = 2;
  } else if (currentBetType === 'number' && winningSector === selectedNumber) {
    win = true;
    multiplier = 10;
  }

  if (win) {
    const winAmount = betAmount * multiplier;
    balance += winAmount;
    balanceEl.textContent = balance;
    resultEl.textContent = message + `🎉 Выиграл ${winAmount} ❄️!`;
    resultEl.style.color = "#4caf50";
  } else {
    resultEl.textContent = message + `😢 Проиграл ${betAmount} ❄️.`;
    resultEl.style.color = "#ff4a4a";
    
    if (balance < betAmount) {
      setTimeout(() => overlay.classList.remove('hidden'), 1500);
    }
  }
}