import Phaser from 'phaser';
import { WORLD_WIDTH, landmarks } from './landmarks';

const GROUND_Y = 510;
const PLAYER_SPEED = 220;
const JUMP_SPEED = -450;
const INTERACT_DISTANCE = 120;

export class PortfolioScene extends Phaser.Scene {
  constructor(callbacks) {
    super({ key: 'PortfolioScene' });
    this.callbacks = callbacks;
    this.landmarkBodies = [];
    this.explored = new Set();
    this.activeLandmark = null;
    this.portalUnlocked = false;
  }

  preload() {}

  create() {
    const { width, height } = this.scale;

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, height);
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, height + 200);

    this.createSky(width, height);
    this.createParallaxClouds(height);
    this.createTerrain(height);
    this.createLandmarks();
    this.createPlayer();
    this.createTooltip();
    this.createDust();
    this.createControls();

    this.cameras.main.startFollow(this.player, true, 0.06, 0.06);
    this.cameras.main.setDeadzone(width * 0.35, height);

    this.callbacks.onHint('WASD / Arrow keys to move • Space to jump • E to interact');
  }

  createSky(width, height) {
    const background = this.add.graphics();
    background.fillGradientStyle(0xe3eef8, 0xe3eef8, 0xf2f6ef, 0xf2f6ef, 1);
    background.fillRect(0, 0, WORLD_WIDTH, height);

    const farHills = this.add.group();
    for (let i = 0; i < 9; i += 1) {
      const hill = this.add.ellipse(300 + i * 430, height - 130, 500, 180, 0xdbe5d7, 0.85);
      farHills.add(hill);
    }

    const midHills = this.add.group();
    for (let i = 0; i < 8; i += 1) {
      const hill = this.add.ellipse(170 + i * 470, height - 90, 420, 140, 0xcddcc8, 0.9);
      midHills.add(hill);
    }

    this.farHills = farHills.getChildren();
    this.midHills = midHills.getChildren();
  }

  createParallaxClouds(height) {
    this.clouds = [];
    for (let i = 0; i < 14; i += 1) {
      const cloud = this.add.container(200 + i * 300, 120 + (i % 4) * 45);
      const c1 = this.add.ellipse(-20, 0, 90, 44, 0xffffff, 0.45);
      const c2 = this.add.ellipse(30, -6, 100, 52, 0xffffff, 0.5);
      const c3 = this.add.ellipse(80, 2, 85, 40, 0xffffff, 0.4);
      cloud.add([c1, c2, c3]);
      cloud.setDepth(-3);
      this.clouds.push(cloud);
    }

    this.time.addEvent({
      delay: 40,
      loop: true,
      callback: () => {
        this.clouds.forEach((cloud, index) => {
          cloud.x += 0.12 + index * 0.008;
          if (cloud.x > WORLD_WIDTH + 140) {
            cloud.x = -140;
          }
        });
      }
    });
  }

  createTerrain(height) {
    this.ground = this.add.rectangle(WORLD_WIDTH / 2, GROUND_Y + 42, WORLD_WIDTH, 150, 0xd8ccb8);
    this.groundShadow = this.add.rectangle(WORLD_WIDTH / 2, GROUND_Y + 5, WORLD_WIDTH, 18, 0xc6b79d, 0.5);

    const groundBody = this.physics.add.staticBody(WORLD_WIDTH / 2, GROUND_Y + 42, WORLD_WIDTH, 150);
    this.groundCollider = groundBody.gameObject;
  }

  createLandmarks() {
    landmarks.forEach((landmark) => {
      const base = this.add.rectangle(landmark.x, GROUND_Y - 25, 94, 86, landmark.color, 0.85).setStrokeStyle(2, 0xffffff, 0.35);
      const top = this.add.rectangle(landmark.x, GROUND_Y - 78, 54, 26, 0xf3f4f0, 0.9);
      const glow = this.add.circle(landmark.x, GROUND_Y - 35, 64, 0xffffff, 0).setBlendMode('ADD');

      if (landmark.id === 'tree') {
        base.setSize(48, 64).setFillStyle(0x8b7158, 0.85);
        top.destroy();
        this.add.ellipse(landmark.x, GROUND_Y - 92, 130, 110, 0x9cb292, 0.94);
      }

      if (landmark.id === 'lighthouse') {
        base.setSize(70, 140).setFillStyle(0xded8cf, 0.9);
        this.add.circle(landmark.x, GROUND_Y - 132, 20, 0xf1ecdf, 0.95);
      }

      this.add.text(landmark.x, GROUND_Y - 145, landmark.label, {
        fontFamily: 'Inter, sans-serif',
        fontSize: '15px',
        color: '#4d585f'
      }).setOrigin(0.5);

      const body = this.add.zone(landmark.x, GROUND_Y - 35, 130, 150);
      this.physics.add.existing(body, true);

      this.landmarkBodies.push({ landmark, glow, body });
    });
  }

  createPlayer() {
    this.player = this.add.rectangle(120, GROUND_Y - 80, 30, 52, 0x4a5760, 1).setOrigin(0.5, 1);
    this.playerShadow = this.add.ellipse(120, GROUND_Y + 4, 42, 12, 0x8b8376, 0.45);
    this.physics.add.existing(this.player);

    this.player.body.setCollideWorldBounds(true);
    this.player.body.setGravityY(920);
    this.player.body.setSize(30, 52, true);
    this.physics.add.collider(this.player, this.groundCollider);
  }

  createDust() {
    this.dust = this.add.circle(this.player.x, this.player.y, 12, 0xffffff, 0);
  }

  createTooltip() {
    this.tooltip = this.add.text(0, 0, 'Press E to Explore', {
      fontFamily: 'Inter, sans-serif',
      fontSize: '14px',
      color: '#2f3940',
      backgroundColor: 'rgba(255,255,255,0.88)',
      padding: { x: 10, y: 5 }
    }).setOrigin(0.5).setVisible(false);
  }

  createControls() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D');
    this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.jumpKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  unlockPortalIfNeeded() {
    if (!this.portalUnlocked && this.explored.size >= 3) {
      this.portalUnlocked = true;
      this.callbacks.onAchievement("You've explored the world.");
      this.callbacks.onPortalUnlock();
    }
  }

  update() {
    const movingLeft = this.cursors.left.isDown || this.wasd.A.isDown;
    const movingRight = this.cursors.right.isDown || this.wasd.D.isDown;

    if (movingLeft) {
      this.player.body.setVelocityX(-PLAYER_SPEED);
    } else if (movingRight) {
      this.player.body.setVelocityX(PLAYER_SPEED);
    } else {
      this.player.body.setVelocityX(0);
    }

    const onFloor = this.player.body.blocked.down || this.player.body.touching.down;
    if ((Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.wasd.W) || Phaser.Input.Keyboard.JustDown(this.jumpKey)) && onFloor) {
      this.player.body.setVelocityY(JUMP_SPEED);
    }

    this.playerShadow.x = this.player.x;
    this.player.x = Phaser.Math.Clamp(this.player.x, 0, WORLD_WIDTH);

    if (onFloor && Math.abs(this.player.body.velocity.x) > 10) {
      this.player.y += Math.sin(this.time.now * 0.02) * 0.15;
    }

    if (onFloor && Math.abs(this.player.body.velocity.x) <= 5 && this.dust.alpha > 0.01) {
      this.dust.alpha *= 0.92;
    }

    if (Phaser.Input.Keyboard.JustDown(this.jumpKey) && !onFloor) {
      this.dust.setAlpha(0);
    }

    if (onFloor && Phaser.Input.Keyboard.JustDown(this.jumpKey)) {
      this.dust.setPosition(this.player.x, GROUND_Y + 5);
      this.dust.setScale(0.4);
      this.dust.setAlpha(0.32);
      this.tweens.add({ targets: this.dust, scale: 1.2, alpha: 0, duration: 540, ease: 'Sine.easeOut' });
    }

    const scrollX = this.cameras.main.scrollX;
    this.farHills.forEach((hill, i) => {
      hill.x = 300 + i * 430 + scrollX * 0.08;
    });

    this.midHills.forEach((hill, i) => {
      hill.x = 170 + i * 470 + scrollX * 0.14;
    });

    this.handleInteractions();
  }

  handleInteractions() {
    let nearest = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    this.landmarkBodies.forEach((entry) => {
      const distance = Math.abs(this.player.x - entry.landmark.x);
      const lighthouseLocked = entry.landmark.id === 'lighthouse' && !this.portalUnlocked;
      const active = distance < INTERACT_DISTANCE && !lighthouseLocked;

      entry.glow.alpha = Phaser.Math.Linear(entry.glow.alpha, active ? 0.18 : 0, 0.18);

      if (active && distance < nearestDistance) {
        nearestDistance = distance;
        nearest = entry.landmark;
      }
    });

    this.activeLandmark = nearest;

    if (nearest) {
      this.tooltip.setVisible(true);
      this.tooltip.setPosition(nearest.x, GROUND_Y - 185);
      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
        this.explored.add(nearest.id);
        this.unlockPortalIfNeeded();
        this.callbacks.onOpenLandmark(nearest);
      }
    } else {
      this.tooltip.setVisible(false);
    }
  }
}
