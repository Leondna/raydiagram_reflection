const canvas = document.getElementById('rayCanvas');
const ctx = canvas.getContext('2d');

const stepTitle = document.getElementById('stepTitle');
const stepInstruction = document.getElementById('stepInstruction');
const keyIdea = document.getElementById('keyIdea');
const caption = document.getElementById('caption');
const stepCounter = document.getElementById('stepCounter');
const progressFill = document.getElementById('progressFill');
const feedback = document.getElementById('feedback');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const resetBtn = document.getElementById('resetBtn');
const checkBtn = document.getElementById('checkBtn');
const labelsToggle = document.getElementById('labelsToggle');
const constructionToggle = document.getElementById('constructionToggle');

const W = canvas.width;
const H = canvas.height;
const mirrorY = 260;
const mirrorStart = 90;
const mirrorEnd = 825;

const objectSquare = { x: 240, y: 430, size: 90 };
const objectPoint = { x: objectSquare.x + objectSquare.size, y: objectSquare.y }; // corner used for the single ray
const imageSquare = reflectSquareAcrossMirror(objectSquare);
const imagePoint = reflectAcrossMirror(objectPoint);
const eye = { x: 750, y: 525 };
const reflectionPoint = intersectionWithHorizontal(imagePoint, eye, mirrorY);

let currentStep = 0;
let userClicks = [];

const steps = [
  {
    title: 'Step 1: Locate the image',
    instruction: 'A plane mirror forms an image the same distance behind the mirror as the object is in front of it. Click “Next step” to reveal the dotted image square behind the mirror.',
    idea: 'The image is virtual, so draw the square with dotted lines behind the mirror.',
    caption: 'Start with the square object and the mirror. The virtual image will be directly behind the mirror.',
    check: 'The image square should be the same size as the object square, the same distance behind the mirror, and dotted.'
  },
  {
    title: 'Step 2: Join image to eye',
    instruction: 'Draw a straight dotted line from the chosen corner of the image square to the eye. This is the virtual ray: it shows where the eye thinks the light came from.',
    idea: 'The dotted virtual ray is not a real light path behind the mirror.',
    caption: 'The dotted line from the image corner to the eye crosses the mirror at the reflection point.',
    check: 'The virtual ray must be dotted and must pass through the eye and the chosen image corner.'
  },
  {
    title: 'Step 3: Draw the reflected ray',
    instruction: 'Only the part in front of the mirror is a real ray. Draw the solid reflected ray from the mirror to the eye.',
    idea: 'After reflection, real light travels from the mirror to the eye.',
    caption: 'Solid rays show real light paths. Dotted rays show virtual extensions.',
    check: 'The reflected ray should be solid and should go from the mirror to the eye.'
  },
  {
    title: 'Step 4: Draw the incident ray and arrows',
    instruction: 'Complete the diagram by drawing the incident ray from the matching corner of the object square to the mirror. Add arrows: object → mirror → eye. That is the light’s real journey.',
    idea: 'Light must travel from the object to the mirror, then reflect into the eye.',
    caption: 'Finished diagram: square object, dotted square image, incident ray, reflected ray, and virtual ray.',
    check: 'The arrows should point from the object to the mirror, then from the mirror to the eye. The virtual ray points backward toward the image only as a construction line.'
  }
];

function reflectAcrossMirror(p) {
  return { x: p.x, y: mirrorY - (p.y - mirrorY) };
}

function reflectSquareAcrossMirror(square) {
  const topLeft = reflectAcrossMirror({ x: square.x, y: square.y });
  const bottomRight = reflectAcrossMirror({ x: square.x + square.size, y: square.y + square.size });
  return {
    x: square.x,
    y: bottomRight.y,
    size: square.size
  };
}

function intersectionWithHorizontal(p1, p2, y) {
  const t = (y - p1.y) / (p2.y - p1.y);
  return { x: p1.x + t * (p2.x - p1.x), y };
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  drawMirror();
  drawObject();
  drawEye();
  if (constructionToggle.checked) drawConstructionHints();
  if (currentStep >= 0) drawImage(currentStep === 0 ? 0.35 : 1);
  if (currentStep >= 1) drawVirtualRay();
  if (currentStep >= 2) drawReflectedRay();
  if (currentStep >= 3) drawIncidentRay();
  if (labelsToggle.checked) drawLabels();
  drawStepMarker();
}

function drawMirror() {
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#111';
  line(mirrorStart, mirrorY, mirrorEnd, mirrorY);
  ctx.lineWidth = 2;
  for (let x = mirrorStart + 15; x < mirrorEnd; x += 42) {
    line(x, mirrorY, x - 28, mirrorY - 28);
  }
  ctx.restore();
}

function drawObject() {
  ctx.save();
  ctx.strokeStyle = '#111';
  ctx.fillStyle = 'rgba(0,0,0,0.04)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.rect(objectSquare.x, objectSquare.y, objectSquare.size, objectSquare.size);
  ctx.fill();
  ctx.stroke();
  markCorner(objectPoint, '#111');
  ctx.restore();
}

function drawImage(alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#174ee7';
  ctx.fillStyle = 'rgba(23,78,231,0.05)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.rect(imageSquare.x, imageSquare.y, imageSquare.size, imageSquare.size);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  markCorner(imagePoint, '#174ee7');
  ctx.restore();
}

function drawVirtualRay() {
  ctx.save();
  ctx.strokeStyle = '#174ee7';
  ctx.fillStyle = '#174ee7';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  arrowLine(imagePoint.x, imagePoint.y, reflectionPoint.x, reflectionPoint.y, 14, false);
  ctx.setLineDash([]);
  ctx.restore();
}

function drawReflectedRay() {
  ctx.save();
  ctx.strokeStyle = '#174ee7';
  ctx.fillStyle = '#174ee7';
  ctx.lineWidth = 3;
  arrowLine(reflectionPoint.x, reflectionPoint.y, eye.x, eye.y, 15);
  ctx.restore();
}

function drawIncidentRay() {
  ctx.save();
  ctx.strokeStyle = '#174ee7';
  ctx.fillStyle = '#174ee7';
  ctx.lineWidth = 3;
  arrowLine(objectPoint.x, objectPoint.y, reflectionPoint.x, reflectionPoint.y, 15);
  ctx.restore();
}

function drawEye() {
  ctx.save();
  ctx.strokeStyle = '#333';
  ctx.fillStyle = '#333';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(eye.x, eye.y, 44, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(eye.x, eye.y, 44, Math.PI * 0.05, Math.PI * 0.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(eye.x - 12, eye.y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawConstructionHints() {
  ctx.save();
  if (currentStep === 0) {
    ctx.strokeStyle = 'rgba(23,78,231,0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 7]);
    line(objectSquare.x, objectSquare.y, imageSquare.x, imageSquare.y + imageSquare.size);
    line(objectSquare.x + objectSquare.size, objectSquare.y + objectSquare.size, imageSquare.x + imageSquare.size, imageSquare.y);
    ctx.fillStyle = 'rgba(23,78,231,0.8)';
    ctx.font = '18px system-ui';
    ctx.fillText('equal distance in front and behind', objectSquare.x + objectSquare.size + 18, mirrorY + 74);
  }
  if (currentStep === 1) highlightPoint(reflectionPoint, 'reflection point');
  if (currentStep === 2) highlightSegment(reflectionPoint, eye, 'real reflected ray');
  if (currentStep === 3) highlightSegment(objectPoint, reflectionPoint, 'incident ray');
  ctx.restore();
}

function highlightPoint(p, text) {
  ctx.save();
  ctx.strokeStyle = 'rgba(23,78,231,0.9)';
  ctx.fillStyle = 'rgba(23,78,231,0.1)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#174ee7';
  ctx.font = '18px system-ui';
  ctx.fillText(text, p.x + 22, p.y - 12);
  ctx.restore();
}

function highlightSegment(a, b, text) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(23,78,231,0.18)';
  ctx.lineWidth = 16;
  line(a.x, a.y, b.x, b.y);
  ctx.fillStyle = '#174ee7';
  ctx.font = '18px system-ui';
  ctx.fillText(text, mx + 10, my - 16);
  ctx.restore();
}

function drawLabels() {
  ctx.save();
  ctx.font = '24px system-ui';
  ctx.fillStyle = '#111';
  ctx.fillText('mirror', 18, mirrorY + 8);
  ctx.fillText('object square', 120, 552);
  ctx.fillText('eye', 805, 520);
  ctx.fillStyle = '#174ee7';
  ctx.fillText('image', 100, 92);
  if (currentStep >= 1) ctx.fillText('virtual ray', 420, 142);
  if (currentStep >= 2) ctx.fillText('reflected ray', 610, 406);
  if (currentStep >= 3) ctx.fillText('incident ray', 300, 392);
  ctx.restore();
}

function drawStepMarker() {
  const p = currentStep === 0 ? imagePoint : currentStep === 1 ? reflectionPoint : currentStep === 2 ? eye : objectPoint;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 180, 0, 0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function markCorner(p, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function line(x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function arrowLine(x1, y1, x2, y2, headLength = 12, showMidArrow = true) {
  line(x1, y1, x2, y2);
  if (showMidArrow) {
    const mx = x1 + (x2 - x1) * 0.62;
    const my = y1 + (y2 - y1) * 0.62;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    drawArrowHead(mx, my, angle, headLength);
  }
}

function drawArrowHead(x, y, angle, len) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - len * Math.cos(angle - Math.PI / 6), y - len * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x - len * Math.cos(angle + Math.PI / 6), y - len * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

function updateUI() {
  const step = steps[currentStep];
  stepTitle.textContent = step.title;
  stepInstruction.textContent = step.instruction;
  keyIdea.textContent = step.idea;
  caption.textContent = step.caption;
  stepCounter.textContent = `Step ${currentStep + 1} of ${steps.length}`;
  progressFill.style.width = `${((currentStep + 1) / steps.length) * 100}%`;
  prevBtn.disabled = currentStep === 0;
  nextBtn.textContent = currentStep === steps.length - 1 ? 'Finish' : 'Next step';
  feedback.textContent = '';
  feedback.className = '';
  draw();
}

function checkStep() {
  feedback.textContent = steps[currentStep].check;
  feedback.className = 'good';
}

prevBtn.addEventListener('click', () => {
  if (currentStep > 0) currentStep--;
  updateUI();
});

nextBtn.addEventListener('click', () => {
  if (currentStep < steps.length - 1) currentStep++;
  updateUI();
});

resetBtn.addEventListener('click', () => {
  currentStep = 0;
  userClicks = [];
  updateUI();
});

checkBtn.addEventListener('click', checkStep);
labelsToggle.addEventListener('change', draw);
constructionToggle.addEventListener('change', draw);

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  const targets = [imagePoint, reflectionPoint, eye, objectPoint];
  const target = targets[currentStep];
  const d = Math.hypot(x - target.x, y - target.y);
  if (d < 35) {
    feedback.textContent = 'Correct spot. Now use the line shown to complete this step in your notebook.';
    feedback.className = 'good';
  } else {
    feedback.textContent = 'Try again. Use the highlighted clue on the diagram.';
    feedback.className = 'try';
  }
});

updateUI();
