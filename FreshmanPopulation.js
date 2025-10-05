class FreshmanPopulation {
  constructor(nra) {
    this.nra = nra;
    this.freshmen = [];
    this.reproductionInterval = 10000;
    this.lastReproduction = millis();
    this.lastTransformation = millis();
    this.initPopulation();
  }

  initPopulation() { for (let i = 0; i < 20; i++) this.addFreshman(); }

  addFreshman() {
    let x, y;
    do { x = random(width); y = random(height); }
    while (this.isInsideNRA(x, y) || this.isTooCloseToNRA(x, y));
    this.freshmen.push(new Freshman(x, y));
  }

  add(x, y, cap) { if (this.freshmen.length >= cap) return; this.freshmen.push(new Freshman(x, y)); }
  count() { return this.freshmen.length; }

  isTooCloseToNRA(x, y) {
    let d = 50;
    return (x >= this.nra.x - d && x <= this.nra.x + this.nra.width + d &&
            y >= this.nra.y - d && y <= this.nra.y + this.nra.height + d);
  }

  reproduce() {
    if (millis() - this.lastReproduction >= this.reproductionInterval &&
        this.freshmen.length < MAX_FRESHMEN) {
      this.lastReproduction = millis();
      let newFreshmen = [];
      for (let freshman of this.freshmen) {
        for (let i = 0; i < 5; i++) {
          if (this.freshmen.length + newFreshmen.length < MAX_FRESHMEN) {
            let dx = random(-10, 10), dy = random(-10, 10);
            newFreshmen.push(new Freshman(freshman.x + dx, freshman.y + dy, freshman.target));
          } else break;
        }
      }
      this.freshmen = this.freshmen.concat(newFreshmen);
    }
  }

  transformToFH() {
    if (millis() - this.lastTransformation >= 20000) {
      this.lastTransformation = millis();
      for (let i = 0; i < min(5, this.freshmen.length); i++) {
        let f = this.freshmen[i];
        fortuneHunters.push(new FortuneHunter(f.x, f.y));
      }
      this.freshmen.splice(0, min(5, this.freshmen.length));
    }
  }

  removeFreshmen(count) { for (let i = 0; i < min(count, this.freshmen.length); i++) this.freshmen.shift(); }

  update() {
    let targets = fortuneHunters.concat(idealistTrailBlazers, bitcoinStrings.bitcoinStrings);
    for (let f of this.freshmen) {
      let nearestTarget = f.findNearest(targets);
      if (nearestTarget) f.moveToTarget(nearestTarget);
    }
  }

  display() { for (let f of this.freshmen) f.display(); }

  isInsideNRA(x, y) {
    return (x >= this.nra.x && x <= this.nra.x + this.nra.width &&
            y >= this.nra.y && y <= this.nra.y + this.nra.height);
  }
}
