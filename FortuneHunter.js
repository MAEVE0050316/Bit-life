class FortuneHunter {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.diameter = 15;
    this.color = color(255, 120, 0);
    this.lastTransformation = millis();
    this.lastAbsorptionTime = millis();
    this.targetType = "bitcoin";
    this.lastTargetTypeUpdate = millis();
    this.chooseTargetType();
  }

  chooseTargetType() { this.targetType = random(1) < 0.8 ? "bitcoin" : "tech_idealist"; }

  display() { fill(this.color); noStroke(); ellipse(this.x, this.y, this.diameter, this.diameter); }

  updateTargetType() {
    if (millis() - this.lastTargetTypeUpdate > 5000) {
      this.chooseTargetType(); this.lastTargetTypeUpdate = millis();
    }
  }

  moveToTarget(target) {
    if (!target) return;
    let angle = atan2(target.y - this.y, target.x - this.x);
    let distance = dist(this.x, this.y, target.x, target.y);
    let speed = 2;

    let newX = this.x + speed * cos(angle);
    let newY = this.y + speed * sin(angle);

    if (!isInsideNRA(newX, newY)) {
      this.x = newX; this.y = newY;
      if (distance > this.diameter) { this.x += speed * cos(angle); this.y += speed * sin(angle); }
      if (distance < 50) this.shake();
      this.x = constrain(this.x, 0, width); this.y = constrain(this.y, 0, height);
    }
    if (this.x < 0 || this.x > width) this.x = constrain(this.x, 0, width);
    if (this.y < 0 || this.y > height) this.y = constrain(this.y, 0, height);

    this.avoidOverlap(fortuneHunters);
  }

  avoidOverlap(fortuneHunters) {
    fortuneHunters.forEach((other) => {
      if (other !== this && dist(this.x, this.y, other.x, other.y) < this.diameter) {
        let angle = atan2(other.y - this.y, other.x - this.x);
        this.x -= cos(angle); this.y -= sin(angle);
      }
    });
  }

  shake() { this.x += random(-1, 1); this.y += random(-1, 1); }

  bounceOthers(...groups) {
    const proximity = 20;
    for (const group of groups) {
      for (const character of group) {
        if (character === this) continue;
        if (typeof character.x !== 'number' || typeof character.y !== 'number') continue;
        if (dist(this.x, this.y, character.x, character.y) < proximity) {
          let angle = atan2(character.y - this.y, character.x - this.x);
          let repulsionForce = 2;
          character.x += repulsionForce * cos(angle);
          character.y += repulsionForce * sin(angle);
          character.x = constrain(character.x, 0, width);
          character.y = constrain(character.y, 0, height);
        }
      }
    }
  }

  absorbBitcoinCharacter(bitcoinCharacters) {
    if (millis() - this.lastAbsorptionTime >= 20000) {
      for (let i = bitcoinCharacters.length - 1; i >= 0; i--) {
        let btc = bitcoinCharacters[i];
        if (dist(this.x, this.y, btc.x, btc.y) < 20) {
          bitcoinCharacters.splice(i, 1);
          this.lastAbsorptionTime = millis();
          break;
        }
      }
    }
  }
}
