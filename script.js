const PARTICIPANTS = window.DRAW.map(e => e.giver);
const container = document.getElementById('cards');
const modal = document.getElementById('modal');
const modalText = document.getElementById('modalText');
const modalInput = document.getElementById('modalInput');
const modalError = document.getElementById('modalError');

// Код з особистого посилання (?k=КОД), якщо він є
const urlCode = new URLSearchParams(location.search).get('k');
const fromLink = urlCode ? Lock.unlock(urlCode, window.DRAW) : null;

let pending = null;

function openModal(name) {
  pending = name;
  modalText.innerHTML = `<b>${name}</b>, введи свій особистий код 🎅`;
  modalInput.value = '';
  modalError.textContent = '';
  modal.classList.remove('hidden');
  modalInput.focus();
}
function closeModal() { modal.classList.add('hidden'); pending = null; }

function tryCode() {
  const res = Lock.unlock(modalInput.value, window.DRAW);
  if (!res || res.giver !== pending) {
    modalError.textContent = 'Код не підходить 😕';
    return;
  }
  const card = container.querySelector(`[data-name="${pending}"]`);
  closeModal();
  reveal(card, res.receiver);
}

document.getElementById('modalYes').onclick = tryCode;
document.getElementById('modalNo').onclick = closeModal;
modalInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') tryCode();
  if (e.key === 'Escape') closeModal();
});

function reveal(card, receiver) {
  card.querySelector('.to').textContent = receiver;
  card.classList.add('flipped');
}

function hide(card) {
  card.classList.remove('flipped');
  setTimeout(() => { card.querySelector('.to').textContent = ''; }, 800);
}

PARTICIPANTS.forEach(name => {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.name = name;
  card.innerHTML = `
    <div class="card-inner">
      <div class="face front">
        <div class="bow">🎀</div>
        <div class="name">${name}</div>
        <div class="tap">натисни, щоб відкрити</div>
      </div>
      <div class="face back">
        <div class="from">${name}, ти даруєш подарунок</div>
        <div class="arrow">🎁</div>
        <div class="to"></div>
        <div class="hide">сховати</div>
      </div>
    </div>`;

  card.addEventListener('click', () => {
    if (card.classList.contains('flipped')) return hide(card);
    if (fromLink && fromLink.giver === name) return reveal(card, fromLink.receiver);
    openModal(name);
  });

  if (fromLink) card.classList.add(fromLink.giver === name ? 'mine' : 'dim');
  container.appendChild(card);
});

if (fromLink) {
  document.getElementById('subtitle').textContent =
    `Привіт, ${fromLink.giver}! Натисни на свій подарунок, щоб дізнатися, кому ти даруєш 🎅`;
}

// Сніжинки
const snow = document.getElementById('snow');
const flakes = ['❄', '❅', '❆', '•'];
for (let i = 0; i < 40; i++) {
  const f = document.createElement('span');
  f.className = 'flake';
  f.textContent = flakes[Math.floor(Math.random() * flakes.length)];
  f.style.left = Math.random() * 100 + 'vw';
  f.style.fontSize = (8 + Math.random() * 18) + 'px';
  f.style.animationDuration = (6 + Math.random() * 10) + 's';
  f.style.animationDelay = (-Math.random() * 16) + 's';
  f.style.opacity = .3 + Math.random() * .7;
  snow.appendChild(f);
}
