class BitcoinStrings {
  constructor(nraPercentage) {
    this.textSize = 15;
    this.quantity = 50;
    this.bitcoinStrings = [];

    for (let i = 0; i < this.quantity; i++) {
      let x, y;
      if (i < this.quantity * nraPercentage) {
        x = random(nra.x, nra.x + nra.width);
        y = random(nra.y, nra.y + nra.height);
      } else {
        x = random(width - nra.width);
        y = random(height - nra.height);
      }
      let stringColor = color(0, 200, 0);
      let shape = this.generateRandomString();
      this.bitcoinStrings.push({ x, y, color: stringColor, text: shape, vx:0, vy:0 });
    }
  }

  initVelocities() { for (let b of this.bitcoinStrings){ b.vx = 0; b.vy = 0; } }

  moveStrings() {
    for (let b of this.bitcoinStrings) {
      b.x += b.vx; b.y += b.vy;
      b.vx *= 0.95; b.vy *= 0.95;
    }
  }

  generateRandomString() {
    let length = floor(random(5, 15)), result = "";
    let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    for (let i = 0; i < length; i++) result += chars.charAt(floor(random(chars.length)));
    return result;
  }

  addAt(x,y){
    const stringColor = color(0, 200, 0);
    const shape = this.generateRandomString();
    this.bitcoinStrings.push({ x, y, color: stringColor, text: shape, vx:0, vy:0 });
  }
  count(){ return this.bitcoinStrings.length; }

  display() {
    stroke(0, 255, 0); strokeWeight(3);
    for (let bitcoin of this.bitcoinStrings) {
      fill(bitcoin.color); textSize(this.textSize);
      text(bitcoin.text, bitcoin.x, bitcoin.y);
    }
    noStroke();
  }
}
