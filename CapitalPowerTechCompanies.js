class CapitalPowerTechCompanies {
  constructor(nra, nraPercentage) {
    this.nra = nra;
    this.nraPercentage = nraPercentage;
    this.lines = [];
    this.bitcoinCharacters = [];
    this.iterationInterval = 40000;
    this.lastIteration = millis();
    this.initLines();
  }

  initLines() { for (let i = 0; i < 15; i++) this.addLine(); }

  isInsideNRA(x, y) {
    return (x >= this.nra.x && x <= this.nra.x + this.nra.width &&
            y >= this.nra.y && y <= this.nra.y + this.nra.height);
  }

  addLine() {
    let x, y;
    do { x = random(width); y = random(height); }
    while (this.isInsideNRA(x, y));

    let angle = random(TWO_PI), velocity = random(1, 3);
    this.lines.push({
      x1: x, y1: y, x2: x + random(-50, 50), y2: y + random(-50, 50),
      color: color(0, 0, 255),
      vx: velocity * cos(angle), vy: velocity * sin(angle),
    });
  }

  addLineNear(x,y){
    if (this.isInsideNRA(x, y)) return;
    const angle = random(TWO_PI), v = random(1,3);
    this.lines.push({
      x1:x, y1:y, x2:x + random(-50, 50), y2:y + random(-50, 50),
      color: color(0,0,255), vx: v*cos(angle), vy: v*sin(angle)
    });
  }

  moveLines() {
    for (let line of this.lines) {
      line.x1 += line.vx; line.y1 += line.vy;
      line.x2 += line.vx; line.y2 += line.vy;

      if (random(1) < 0.05) {
        let angle = random(TWO_PI);
        line.vx = random(1, 3) * cos(angle);
        line.vy = random(1, 3) * sin(angle);
      }
      if (line.x1 < 0 || line.x1 > width || line.x2 < 0 || line.x2 > width) line.vx *= -1;
      if (line.y1 < 0 || line.y1 > height || line.y2 < 0 || line.y2 > height) line.vy *= -1;
    }
  }

  generateBitcoinCharacter() {
    let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    return chars.charAt(floor(random(chars.length)));
  }

  update() {
    this.moveLines();
    if (millis() - this.lastIteration >= this.iterationInterval) {
      this.lastIteration = millis();
      for (let i = 0; i < 3; i++) this.addLine();
      for (let l of this.lines) {
        this.bitcoinCharacters.push({
          x: (l.x1 + l.x2) / 2, y: (l.y1 + l.y2) / 2,
          character: this.generateBitcoinCharacter(), color: color(0,255,0),
        });
      }
    }
  }

  display() {
    strokeWeight(2);
    for (let lineObj of this.lines) {
      stroke(lineObj.color);
      line(lineObj.x1, lineObj.y1, lineObj.x2, lineObj.y2);
    }
    noStroke(); textSize(10);
    for (let char of this.bitcoinCharacters) { fill(char.color); text(char.character, char.x, char.y); }
  }

  applyForceToBitcoinString(btcString, line) {
    let pushAngle = atan2(line.y2 - line.y1, line.x2 - line.x1) + PI / 2;
    let pushForce = 5;
    btcString.vx += pushForce * cos(pushAngle);
    btcString.vy += pushForce * sin(pushAngle);
  }

  checkCollisions(bitcoinStrings) {
    for (let line of this.lines) {
      for (let btc of bitcoinStrings.bitcoinStrings) {
        if (this.isColliding(line, btc)) this.applyForceToBitcoinString(btc, line);
      }
    }
  }
  isColliding(line, btc) {
    return (dist(line.x1, line.y1, btc.x, btc.y) < someThreshold ||
            dist(line.x2, line.y2, btc.x, btc.y) < someThreshold);
  }

  boostRate(factor){ this.iterationInterval = max(5000, this.iterationInterval / factor); }
}
