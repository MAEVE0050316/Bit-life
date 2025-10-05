/* ---------- Assets (可留可去) ---------- */
let cardImgs = {};
const ROLES = ["Freshman","Fortune","Trail","Strings","Tech","Regulator"];
function preload() {
  cardImgs.Freshman  = loadImage('assets/cards/cardFreshman.png');
  cardImgs.Fortune   = loadImage('assets/cards/cardFortune.png');
  cardImgs.Trail     = loadImage('assets/cards/cardTrail.png');
  cardImgs.Strings   = loadImage('assets/cards/cardStrings.png');
  cardImgs.Tech      = loadImage('assets/cards/cardTech.png');
  cardImgs.Regulator = loadImage('assets/cards/cardRegulator.png');
}

/* ---------- State ---------- */
let started = false;
let chosenRole = null;

/* ---------- Original globals ---------- */
let nra, bitcoinStrings, techCompanies;
let fortuneHunters = [];
let idealistTrailBlazers = [];
let freshmanPopulation;

// timers
let lastIdealistAddition = 0;
let lastTechRelease = 0;
let lastFortuneHunterAddition = 0;

// constants
window.someThreshold = 5;   // ★ 给 CapitalPowerTechCompanies 用的阈值
const MAX_FRESHMEN = 400;


// NRA dragging
let draggingNRA = false, nraOffsetX = 0, nraOffsetY = 0;

function setup() {
  const parent = document.getElementById('canvas-root') || document.body;
  createCanvas(windowWidth, windowHeight).parent(parent);
  textFont("Arial");

  chosenRole = window.START_ROLE || 'Freshman';
  initSimulation(chosenRole);
  started = true;
}

function draw() {
  if (!started) return;
  background(0);
  runSimulation();
  drawHUD();
}

/* ----------------- Init + Bias ----------------- */
function initSimulation(role){
  // Create NRA
  nra = createNRA();

  // Bitcoin strings
  bitcoinStrings = new BitcoinStrings(0.3);
  bitcoinStrings.initVelocities();

  // Tech companies
  techCompanies = new CapitalPowerTechCompanies(nra, 0.3);

  // Populations
  freshmanPopulation = new FreshmanPopulation(nra);

  fortuneHunters = [];
  for (let i = 0; i < 5; i++) fortuneHunters.push(new FortuneHunter(random(width), random(height)));

  idealistTrailBlazers = [];
  for (let i = 0; i < 5; i++) idealistTrailBlazers.push(new IdealistTrailBlazer(random(width), random(height)));

  lastFortuneHunterAddition = millis();
  lastIdealistAddition = millis();
  lastTechRelease = millis();

  createUI();
  applyRoleBias(role);
}

function applyRoleBias(role){
  if (role === "Freshman") {
    for(let i=0;i<40;i++) freshmanPopulation.add(random(width), random(height), MAX_FRESHMEN);
    freshmanPopulation.reproductionInterval = max(3000, freshmanPopulation.reproductionInterval * 0.6);
  }
  if (role === "Fortune") {
    for(let i=0;i<12;i++) fortuneHunters.push(new FortuneHunter(random(width), random(height)));
    lastFortuneHunterAddition = millis() - 29990;
  }
  if (role === "Trail") {
    for(let i=0;i<12;i++) idealistTrailBlazers.push(new IdealistTrailBlazer(random(width), random(height)));
    lastTechRelease = millis() - 29990;
  }
  if (role === "Strings") {
    for(let i=0;i<60;i++) bitcoinStrings.addAt(random(width), random(height));
  }
  if (role === "Tech") {
    techCompanies.boostRate(2.0);
    for(let i=0;i<8;i++) techCompanies.addLineNear(random(width), random(height));
  }
  if (role === "Regulator") {
    nra.width *= 1.6; nra.height *= 1.6; nra.moveTo(width/2, height/2);
  }
}

/* ----------------- UI：两行按钮 ----------------- */
function createUI(){
  // 清理旧按钮
  document.querySelectorAll('.chip').forEach(b=>b.remove());

  // 第一行：Export(黄) + Menu(白)
  const topBar = document.getElementById('top-bar') || document.body;

  const exportBtn = createButton('Export PNG');
  exportBtn.parent(topBar);
  exportBtn.addClass('chip'); exportBtn.addClass('yellow');
  exportBtn.mousePressed(()=> saveCanvas('bitlife','png'));

  const menuBtn = createButton('Menu');
  menuBtn.parent(topBar);
  menuBtn.addClass('chip'); menuBtn.addClass('white');
  menuBtn.mousePressed(()=> window.location.href='index.html');

  // 第二行：Scenarios（绿）
  const presetBar = document.getElementById('preset-bar') || document.body;
  [
    {name:'Utopia', val:'Utopia'},
    {name:'Strict Regulation', val:'Strict Regulation'},
    {name:'Market Rush', val:'Market Rush'}
  ].forEach(p=>{
    const btn = createButton(p.name);
    btn.parent(presetBar);
    btn.addClass('chip');
    btn.mousePressed(()=> applyPreset(p.val));
  });
}

/* ----------------- Presets ----------------- */
function applyPreset(p){
  if (p === 'Utopia') {
    nra.width = width * 0.18; nra.height = height * 0.18;
    techCompanies.iterationInterval = 40000;
    freshmanPopulation.reproductionInterval = 10000;
  }
  if (p === 'Strict Regulation') {
    nra.width = width * 0.35; nra.height = height * 0.35;
    techCompanies.iterationInterval = 50000;
    freshmanPopulation.reproductionInterval = 14000;
  }
  if (p === 'Market Rush') {
    nra.width = width * 0.22; nra.height = height * 0.22;
    techCompanies.iterationInterval = 15000;
    freshmanPopulation.reproductionInterval = 7000;
    for(let i=0;i<15;i++) bitcoinStrings.addAt(random(width), random(height));
    for(let i=0;i<4;i++)  fortuneHunters.push(new FortuneHunter(random(width), random(height)));
  }
}

/* ----------------- Core Simulation ----------------- */
function runSimulation(){
  displayText();
  nra.display();

  bitcoinStrings.display();
  bitcoinStrings.moveStrings();

  freshmanPopulation.update();
  freshmanPopulation.display();
  freshmanPopulation.reproduce();

  techCompanies.update();
  techCompanies.display();
  techCompanies.checkCollisions(bitcoinStrings);

  for (let itb of idealistTrailBlazers) { itb.update(idealistTrailBlazers); itb.display(); }

  for (let fh of fortuneHunters) {
    fh.updateTargetType();
    addNewFortuneHunters();

    let target;
    if (fh.targetType === "bitcoin") {
      target = findNearest(fh, bitcoinStrings.bitcoinStrings);
      fh.moveToTarget(target);
      fh.absorbBitcoinCharacter(bitcoinStrings.bitcoinStrings);
    } else {
      target = findNearest(fh, techCompanies.lines.concat(idealistTrailBlazers));
      fh.moveToTarget(target);
    }

    if (fh.targetType === "bitcoin" && target) {
      fh.bounceOthers(freshmanPopulation.freshmen, fortuneHunters, idealistTrailBlazers);
    }
    fh.display();
  }

  if (millis() - lastIdealistAddition >= 40000) {
    lastIdealistAddition = millis();
    for (let i=0;i<2;i++) idealistTrailBlazers.push(new IdealistTrailBlazer(random(width), random(height)));
    freshmanPopulation.removeFreshmen(2);
  }
  if (millis() - lastTechRelease >= 30000) {
    lastTechRelease = millis();
    for (let i=0;i<3;i++) idealistTrailBlazers.push(new IdealistTrailBlazer(random(width), random(height)));
  }
}

/* ----------------- Helpers ----------------- */
function findNearest(fh, targets) {
  let nearest = null, nearestDist = Infinity;
  for (let t of targets) if (t && typeof t.x==="number" && typeof t.y==="number") {
    const d = dist(fh.x, fh.y, t.x, t.y);
    if (d < nearestDist) { nearestDist = d; nearest = t; }
  }
  return nearest;
}

function displayText() {
  let baseSize = windowHeight / 4.8;
  stroke(255, 215, 0, 250); strokeWeight(8);
  let m = baseSize * 0.2;
  let y1 = windowHeight/4 - baseSize/2 - m;
  let y2 = windowHeight/4 + baseSize/2;
  let y3 = (windowHeight*3)/4 - baseSize/2 - m;
  let y4 = (windowHeight*3)/4 + baseSize/2;

  fill(255,215,0,250);
  textStyle(ITALIC); textAlign(CENTER, CENTER); textSize(baseSize);
  text("''IN", windowWidth/2, y1);
  text("DIGITAL", windowWidth/2, y2);
  text("WE", windowWidth/2, y3);
  text("TRUST''", windowWidth/2, y4);
}

function createNRA() {
  let w = windowWidth * 0.25, h = windowHeight * 0.25;
  let x = windowWidth/2 - w/2, y = windowHeight/2 - h/2;
  let c = color(100, 100, 100, 150);

  return {
    x, y, width:w, height:h, backgroundColor:c,
    display(){ fill(this.backgroundColor); stroke(255,0,0); strokeWeight(5); rect(this.x,this.y,this.width,this.height); },
    moveTo(cx,cy){ this.x = cx - this.width/2; this.y = cy - this.height/2; }
  };
}

function isInsideNRA(x, y) { return x>=nra.x && x<=nra.x+nra.width && y>=nra.y && y<=nra.y+nra.height; }

function addNewFortuneHunters() {
  if (millis() - lastFortuneHunterAddition >= 30000) {
    lastFortuneHunterAddition = millis();
    let x = random(width), y = random(height);
    let fh = new FortuneHunter(x, y);
    fortuneHunters.push(fh);
    let fh2 = new FortuneHunter(x, y);
    fh2.updateTargetType();
    fortuneHunters.push(fh2);
  }
}

function drawHUD(){
  push();
  noStroke(); fill(255); textAlign(RIGHT, TOP); textSize(12);
  const freshCount = freshmanPopulation?.count ? freshmanPopulation.count() : 0;
  const sCount = bitcoinStrings?.count ? bitcoinStrings.count() : 0;
  const techLines = techCompanies?.lines?.length || 0;
  let hud = `FPS: ${nf(frameRate(),2,0)}
Fresh: ${freshCount}
Fortune: ${fortuneHunters.length}
Trail: ${idealistTrailBlazers.length}
Strings: ${sCount}
TechLines: ${techLines}`;
  text(hud, width-16, 16);
  pop();
}

/* 交互 */
function mousePressed(){
  if (!started) return;
  if (isInsideNRA(mouseX, mouseY)) {
    draggingNRA = true;
    nraOffsetX = mouseX - nra.x; nraOffsetY = mouseY - nra.y;
  }
}
function mouseDragged(){ if (draggingNRA){ nra.x = mouseX - nraOffsetX; nra.y = mouseY - nraOffsetY; } }
function mouseReleased(){ draggingNRA = false; }

/* R 返回开始页 */
function keyPressed() {
  if (key === 'R' || key === 'r') window.location.href = 'index.html';
}

function windowResized(){ resizeCanvas(windowWidth, windowHeight); }
