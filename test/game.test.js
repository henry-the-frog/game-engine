import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Vec2, Rect, Entity, Scene, GameLoop, Input, checkCollisions } from '../src/index.js';

describe('Vec2', () => {
  it('should add', () => { const v = new Vec2(1, 2).add(new Vec2(3, 4)); assert.equal(v.x, 4); assert.equal(v.y, 6); });
  it('should subtract', () => { const v = new Vec2(5, 5).sub(new Vec2(2, 3)); assert.equal(v.x, 3); assert.equal(v.y, 2); });
  it('should scale', () => { const v = new Vec2(2, 3).scale(2); assert.equal(v.x, 4); });
  it('should compute length', () => assert.equal(new Vec2(3, 4).length(), 5));
  it('should normalize', () => {
    const v = new Vec2(0, 5).normalize();
    assert.ok(Math.abs(v.length() - 1) < 0.001);
  });
  it('should compute distance', () => assert.equal(new Vec2(0, 0).distanceTo(new Vec2(3, 4)), 5));
  it('should dot product', () => assert.equal(new Vec2(1, 0).dot(new Vec2(0, 1)), 0));
});

describe('Rect', () => {
  it('should check contains', () => {
    const r = new Rect(0, 0, 10, 10);
    assert.equal(r.contains(new Vec2(5, 5)), true);
    assert.equal(r.contains(new Vec2(15, 5)), false);
  });
  it('should check intersection', () => {
    const a = new Rect(0, 0, 10, 10);
    const b = new Rect(5, 5, 10, 10);
    const c = new Rect(20, 20, 5, 5);
    assert.equal(a.intersects(b), true);
    assert.equal(a.intersects(c), false);
  });
  it('should get center', () => {
    const r = new Rect(0, 0, 10, 10);
    assert.equal(r.center.x, 5);
    assert.equal(r.center.y, 5);
  });
});

describe('Entity', () => {
  it('should update position', () => {
    const e = new Entity({ x: 0, y: 0 });
    e.velocity = new Vec2(100, 0);
    e.update(0.5);
    assert.equal(e.position.x, 50);
  });
  it('should check collisions', () => {
    const a = new Entity({ x: 0, y: 0, w: 10, h: 10 });
    const b = new Entity({ x: 5, y: 5, w: 10, h: 10 });
    assert.equal(a.collidesWith(b), true);
  });
  it('should support components', () => {
    const e = new Entity();
    e.addComponent('health', { hp: 100 });
    assert.equal(e.getComponent('health').hp, 100);
  });
  it('should destroy', () => {
    const e = new Entity();
    e.destroy();
    assert.equal(e.active, false);
  });
});

describe('Scene', () => {
  it('should manage entities', () => {
    const scene = new Scene('test');
    scene.add(new Entity({ tag: 'player' }));
    scene.add(new Entity({ tag: 'enemy' }));
    assert.equal(scene.findByTag('player').length, 1);
    assert.equal(scene.findAll().length, 2);
  });
  it('should update entities', () => {
    const scene = new Scene();
    const e = scene.add(new Entity({ x: 0, y: 0 }));
    e.velocity = new Vec2(10, 0);
    scene.update(1);
    assert.equal(e.position.x, 10);
  });
  it('should remove destroyed entities', () => {
    const scene = new Scene();
    const e = scene.add(new Entity());
    e.destroy();
    scene.update(0);
    assert.equal(scene.findAll().length, 0);
  });
  it('should run systems', () => {
    const scene = new Scene();
    let ran = false;
    scene.addSystem(() => { ran = true; });
    scene.update(0);
    assert.equal(ran, true);
  });
});

describe('GameLoop', () => {
  it('should tick', () => {
    let count = 0;
    const loop = new GameLoop(() => count++);
    loop.start();
    loop.tick(); loop.tick(); loop.tick();
    assert.equal(count, 3);
    assert.equal(loop.ticks, 3);
  });
  it('should not tick when stopped', () => {
    let count = 0;
    const loop = new GameLoop(() => count++);
    loop.tick();
    assert.equal(count, 0);
  });
});

describe('Input', () => {
  it('should track keys', () => {
    const input = new Input();
    input.keyDown('ArrowLeft');
    assert.equal(input.isDown('ArrowLeft'), true);
    assert.equal(input.isPressed('ArrowLeft'), true);
    input.update();
    assert.equal(input.isPressed('ArrowLeft'), false);
    assert.equal(input.isDown('ArrowLeft'), true);
  });
  it('should track key release', () => {
    const input = new Input();
    input.keyDown('Space');
    input.keyUp('Space');
    assert.equal(input.isReleased('Space'), true);
  });
});

describe('checkCollisions', () => {
  it('should detect all collision pairs', () => {
    const a = new Entity({ x: 0, y: 0, w: 10, h: 10 });
    const b = new Entity({ x: 5, y: 5, w: 10, h: 10 });
    const c = new Entity({ x: 100, y: 100, w: 5, h: 5 });
    const pairs = [];
    checkCollisions([a, b, c], (e1, e2) => pairs.push([e1, e2]));
    assert.equal(pairs.length, 1);
  });
});
