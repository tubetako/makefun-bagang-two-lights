// Keyboard and mouse, unified into press / hold / release for the rod.

function createInput(canvas, handlers) {
  const input = { holding: false, pressedAt: 0 };

  function press(source) {
    if (input.holding) return;
    input.holding = true;
    input.pressedAt = performance.now();
    handlers.onPress(source);
  }
  function release(source) {
    if (!input.holding) return;
    input.holding = false;
    handlers.onRelease(source);
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space') { e.preventDefault(); press('space'); }
    else handlers.onKey(e.code);
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') { e.preventDefault(); release('space'); }
  });
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    if (handlers.onClick(x, y)) return;
    press('mouse');
  });
  window.addEventListener('pointerup', () => release('mouse'));
  return input;
}
