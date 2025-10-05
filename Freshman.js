class Freshman {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.target = null;
    this.diameter = 5;
    this.color = color(255);
  }

  display() {
    if (!isNaN(this.x) && !isNaN(this.y)) {
      fill(this.color); noStroke();
      ellipse(this.x, this.y, this.diameter, this.diameter);
    }
  }

  moveToTarget(target) {
    if (!target) return;
    let angle = atan2(target.y - this.y, target.x - this.x);
    let distance = dist(this.x, this.y, target.x, target.y);
    let minDistance = 20, speed = 1;
    if (distance > minDistance) { this.x += speed * cos(angle); this.y += speed * sin(angle); }
  }

  findNearest(targets) {
    let nearest = null, nearestDist = Infinity;
    for (let target of targets) {
      if (typeof target.x !== 'number' || typeof target.y !== 'number') continue;
      let d = dist(this.x, this.y, target.x, target.y);
      if (d < nearestDist) { nearestDist = d; nearest = target; }
    }
    return nearest;
  }

  shake() { this.x += random(-1, 1); this.y += random(-1, 1); }
}
