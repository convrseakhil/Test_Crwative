// Location selection in Teleport panel
document.querySelectorAll('.location-item').forEach((item, i) => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.location-item').forEach(el => {
      el.classList.remove('selected');
      el.querySelector('.radio').classList.remove('active');
    });
    item.classList.add('selected');
    item.querySelector('.radio').classList.add('active');

    const thumb = item.querySelector('.loc-thumb');
    const bg = thumb ? thumb.style.backgroundImage : '';
    const preview = document.querySelector('.preview-img');
    if (preview && bg) preview.style.backgroundImage = bg;
  });
});

// Side button toggle (minimap / teleport)
document.querySelectorAll('.side-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.side-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// Route arrow buttons
document.querySelectorAll('.route-arrow').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.style.background = 'rgba(0,229,255,.4)';
    setTimeout(() => btn.style.background = '', 300);
  });
});

// Primary buttons (Teleport Now / Confirm Route)
document.querySelectorAll('.primary-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const orig = btn.textContent.trim();
    btn.textContent = orig.includes('TELEPORT') ? '✓ TELEPORTING...' : '✓ ROUTE CONFIRMED';
    btn.style.background = '#007a8a';
    setTimeout(() => {
      btn.innerHTML = btn.innerHTML.replace(/.*/, orig);
      btn.style.background = '';
    }, 1800);
  });
});

// Joystick drag interaction (visual feedback)
const ring = document.querySelector('.joystick-ring');
if (ring) {
  let dragging = false;
  ring.addEventListener('mousedown', () => { dragging = true; ring.style.borderColor = 'rgba(0,229,255,.9)'; });
  document.addEventListener('mouseup', () => { dragging = false; ring.style.borderColor = ''; });
}
