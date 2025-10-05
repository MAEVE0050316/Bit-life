class IdealistTrailBlazer {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.diameter = 15;
    this.color = color(255, 0, 0);
    this.nearestIdealist = null;
    this.touchingDistance = this.diameter;
  }

  update(idealistTrailBlazers) {
    this.nearestIdealist = this.findNearest(idealistTrailBlazers.filter((itb) => itb !== this));
    if (this.nearestIdealist) {
      let distance = dist(this.x, this.y, this.nearestIdealist.x, this.nearestIdealist.y);
      if (distance > this.touchingDistance) this.moveToTarget(this.nearestIdealist);
    }
  }

  display() { fill(this.color); noStroke(); ellipse(this.x, this.y, this.diameter, this.diameter); }

  findNearest(idealistTrailBlazers) {
    let nearest = null, nearestDist = Infinity;
    for (let itb of idealistTrailBlazers) {
      let d = dist(this.x, this.y, itb.x, itb.y);
      if (d < nearestDist) { nearestDist = d; nearest = itb; }
    }
    return nearest;
  }

  moveToTarget(target) {
    let angle = atan2(target.y - this.y, target.x - this.x);
    this.x += 2 * cos(angle);
    this.y += 2 * sin(angle);
  }
}
