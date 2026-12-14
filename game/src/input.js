// Mouse + keyboard, translated into game intents on the canvas.

function createInput(canvas) {
  const input = {
    hold: false,        // mouse button or Space down
    clicked: false,     // one-shot, consumed each frame
    mouseX: 0,
    mouseY: 0,
    keyPressed: null,   // one-shot key name, consumed each frame
    hoverAny: false,    // set by the UI layer when the pointer is over a control
  };

  function toLogical(evt) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
    const ox = (rect.width - VIEW.width * scale) / 2;
    const oy = (rect.height - VIEW.height * scale) / 2;
    input.mouseX = (evt.clientX - rect.left - ox) / scale;
    input.mouseY = (evt.clientY - rect.top - oy) / scale;
  }

  canvas.addEventListener('mousedown', (evt) => {
    if (evt.button !== 0) return;
    toLogical(evt);
    input.hold = true;
    input.clicked = true;
  });
  window.addEventListener('mouseup', (evt) => {
    if (evt.button !== 0) return;
    input.hold = false;
  });
  canvas.addEventListener('mousemove', toLogical);
  canvas.addEventListener('contextmenu', (evt) => evt.preventDefault());

  window.addEventListener('keydown', (evt) => {
    if (evt.repeat) return;
    const key = evt.key.toLowerCase();
    if (key === ' ') {
      input.hold = true;
      input.clicked = true;
      evt.preventDefault();
    } else if (['b', 'l', 'm', 'escape', 'enter'].includes(key)) {
      input.keyPressed = key;
      if (key === 'escape' || key === 'enter') evt.preventDefault();
    }
  });
  window.addEventListener('keyup', (evt) => {
    if (evt.key === ' ') input.hold = false;
  });

  input.consumeClick = () => {
    const was = input.clicked;
    input.clicked = false;
    return was;
  };
  input.consumeKey = () => {
    const key = input.keyPressed;
    input.keyPressed = null;
    return key;
  };
  return input;
}

// A silent stand-in the screenshot autopilot drives by hand.
function makeScriptedInput() {
  return {
    hold: false,
    clicked: false,
    mouseX: -1,
    mouseY: -1,
    keyPressed: null,
    hoverAny: false,
    consumeClick() { const was = this.clicked; this.clicked = false; return was; },
    consumeKey() { const key = this.keyPressed; this.keyPressed = null; return key; },
  };
}
