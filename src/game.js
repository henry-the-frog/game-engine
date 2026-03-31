// game.js — Tiny 2D game framework (testable without canvas)

export class Vec2 {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }
  add(v) { return new Vec2(this.x + v.x, this.y + v.y); }
  sub(v) { return new Vec2(this.x - v.x, this.y - v.y); }
  scale(s) { return new Vec2(this.x * s, this.y * s); }
  length() { return Math.sqrt(this.x * this.x + this.y * this.y); }
  normalize() { const l = this.length(); return l > 0 ? this.scale(1 / l) : new Vec2(); }
  dot(v) { return this.x * v.x + this.y * v.y; }
  distanceTo(v) { return this.sub(v).length(); }
  clone() { return new Vec2(this.x, this.y); }
}

export class Rect {
  constructor(x, y, w, h) { this.x = x; this.y = y; this.w = w; this.h = h; }
  get left() { return this.x; }
  get right() { return this.x + this.w; }
  get top() { return this.y; }
  get bottom() { return this.y + this.h; }
  get center() { return new Vec2(this.x + this.w / 2, this.y + this.h / 2); }

  contains(point) {
    return point.x >= this.left && point.x <= this.right && point.y >= this.top && point.y <= this.bottom;
  }

  intersects(other) {
    return this.left < other.right && this.right > other.left && this.top < other.bottom && this.bottom > other.top;
  }

  static fromCenter(cx, cy, w, h) {
    return new Rect(cx - w / 2, cy - h / 2, w, h);
  }
}

export class Entity {
  constructor({ x = 0, y = 0, w = 0, h = 0, tag = '' } = {}) {
    this.position = new Vec2(x, y);
    this.velocity = new Vec2();
    this.size = { w, h };
    this.tag = tag;
    this.active = true;
    this.components = new Map();
  }

  get bounds() { return new Rect(this.position.x, this.position.y, this.size.w, this.size.h); }

  addComponent(name, data) { this.components.set(name, data); return this; }
  getComponent(name) { return this.components.get(name); }
  hasComponent(name) { return this.components.has(name); }

  update(dt) {
    this.position = this.position.add(this.velocity.scale(dt));
  }

  collidesWith(other) {
    return this.bounds.intersects(other.bounds);
  }

  destroy() { this.active = false; }
}

export class Scene {
  constructor(name = '') {
    this.name = name;
    this.entities = [];
    this._systems = [];
  }

  add(entity) { this.entities.push(entity); return entity; }
  remove(entity) { entity.active = false; }

  findByTag(tag) { return this.entities.filter(e => e.active && e.tag === tag); }
  findAll() { return this.entities.filter(e => e.active); }

  addSystem(fn) { this._systems.push(fn); }

  update(dt) {
    for (const system of this._systems) system(this.entities.filter(e => e.active), dt);
    for (const entity of this.entities.filter(e => e.active)) entity.update(dt);
    this.entities = this.entities.filter(e => e.active);
  }

  clear() { this.entities = []; }
}

export class GameLoop {
  constructor(updateFn, fps = 60) {
    this._update = updateFn;
    this._fps = fps;
    this._dt = 1 / fps;
    this._running = false;
    this._ticks = 0;
  }

  start() { this._running = true; }
  stop() { this._running = false; }
  get ticks() { return this._ticks; }

  // Manual tick for testing
  tick(dt) {
    if (!this._running) return;
    this._update(dt ?? this._dt);
    this._ticks++;
  }
}

// Input tracking (headless-friendly)
export class Input {
  constructor() {
    this._keys = new Set();
    this._justPressed = new Set();
    this._justReleased = new Set();
  }

  keyDown(key) { this._keys.add(key); this._justPressed.add(key); }
  keyUp(key) { this._keys.delete(key); this._justReleased.add(key); }
  isDown(key) { return this._keys.has(key); }
  isPressed(key) { return this._justPressed.has(key); }
  isReleased(key) { return this._justReleased.has(key); }

  update() { this._justPressed.clear(); this._justReleased.clear(); }
}

// Collision detection utilities
export function checkCollisions(entities, onCollide) {
  const active = entities.filter(e => e.active);
  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      if (active[i].collidesWith(active[j])) {
        onCollide(active[i], active[j]);
      }
    }
  }
}
