class Title extends Phaser.Scene{
    constructor() {
        super('Title')
    }
    preload(){
        this.load.image('logo', 'assets/gameLogo.png');
    }

    create(){
        const logoImg = this.add.image(w/2, h/2 - 30, 'logo').setDisplaySize(160,60)

        this.tweens.add({
            targets: logoImg, y: logoImg.y - 4, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        this.add.text(w/2, h/2+40, 'best '+ loadBEST(),{
            fontSize: '10px',
            color: '#7f8cc9'
        }).setOrigin(0.5);

        const startText = this.add.text(w/2, h/2 + 20, 'tap to start', {
            fontFamily: 'monospace',
            fontSize: '10px',
            color: '#ffffff'
        }).setOrigin(0.5);

        this.time.addEvent({
            delay: 450,
            loop: true,
            callback: ()=> {
                startText.setVisible(!startText.visible)
            }
        });

        const start = () => this.scene.start('Name');
        this.input.once('pointerdown', start);
        this.input.keyboard.once('keydown-SPACE', start);
        this.input.keyboard.once('keydown-ENTER', start);
        //testing the shield 
        
    }
}

class Play extends Phaser.Scene{
    constructor(){super('Play');}

    preload(){
        this.load.image('powerUp', 'assets/triple.png'); 
        this.load.image('heart', 'assets/hearts.png');
        this.load.image('enemy', 'assets/asteroid.png');
        this.load.image('heavy', 'assets/heavyAsteroid.png');
        this.load.image('zig', 'assets/alienSaucer.png');
        this.load.image('enemyBullet', 'assets/enemyBullet.png');
        this.load.image('bullet', 'assets/bullet.png');
        this.load.image('sniper', 'assets/sniper.png');
        this.load.image('crosshair', 'assets/crosshairAim.png');

        this.load.image('starsFar', 'assets/bg/starsFar.png');
        this.load.image('starsNear', 'assets/bg/starsNear.png');
        this.load.image('planetMoon', 'assets/bg/planetMoon.png');
        this.load.image('planetNeptune', 'assets/bg/planetNeptune.png');
        this.load.image('planetJupiter', 'assets/bg/planetJupiter.png');
        this.load.image('planetSaturn', 'assets/bg/planetSaturn.png');
        this.load.image('cloudBig', 'assets/bg/cloudBig.png');
        this.load.image('cloudMid', 'assets/bg/cloudMid.png');
        this.load.image('cloudWisp', 'assets/bg/cloudWisp.png');
        this.load.image('cloudTiny', 'assets/bg/cloudTiny.png');

        this.load.image('shieldRing', 'assets/shieldRing.png')
        this.load.image('shieldPickup', 'assets/shieldPickup.png');
        this.load.image('bomb', 'assets/bomb.png');
    }

    init(data){
        this.incomingRun = data && data.run ? data.run: null;
    }

    create(){
        setupBackground(this)
        this.score = this.incomingRun ? this.incomingRun.score : 0;
        this.lives = this.incomingRun ? this.incomingRun.lives :  totalLives;
        this.over = false;
        this.paused = false;
        this.pauseUI = [];
        this.powerUps = this.physics.add.group();

        Object.entries(sprites).forEach(([key, [sw,sh,color]]) => {
            if(this.textures.exists(key)){
                return;
            }
            const g = this.make.graphics({
                add: false
            });
            g.fillStyle(color).fillRect(0, 0, sw, sh);
            g.generateTexture(key, sw, sh);
            g.destroy();
        });

        this.player = this.physics.add.image(w/2, h-24, 'ship');
        this.player.body.setSize(8,8);
        this.targetX = this.player.x;

        this.bullets = this.physics.add.group();
        this.enemies = this.physics.add.group();

        enemyShooting(this);
        invincibleSetup(this);
        powerUp(this);
        shieldSetup(this);
        bombSetup(this);
        setupEscalation(this, this.incomingRun);
        
        this.physics.add.overlap(this.player, this.powerUps, (player, p) => {
            collectPick(this, p);
        });

        this.physics.add.overlap(this.bullets, this.enemies, (bullet, enemy) => {
            bullet.destroy();
            if ((enemy.heavy || enemy.sniper) && heavySurvival(this,enemy)){
                return;
            }

            this.burst(enemy.x, enemy.y, enemyColor(enemy), 6, 10);

            const drop = rollDrop(this, enemy);
            if (drop){
                dropPickup(this, enemy.x, enemy.y, drop);
            }

            enemy.destroy();
            this.score += enemyPoints(enemy);
            this.scoreText.setText(this.score);
            registerKill(this);
        });

        this.physics.add.overlap(this.player, this.enemies, (player, enemy) => {
            enemy.destroy();
            this.loseLife(true);
        });

        const style = {
            fontFamily: 'monospace', fontSize: '10px', color: '#ffffff'
        };

        this.scoreText = this.add.text(4, 3, String(this.score), style);
        this.lifeIcons = [];

        this.showLives();

        this.input.on('pointermove', (p) => {
            this.targetX = p.x;
        });
        this.input.on('pointerdown', (p, tappedObjects) => {
            if (this.paused){
                if (tappedObjects.length === 0){
                    this.togglePause()
                }
                return;
            }
            this.targetX = p.x;
        });
        this.cursors = this.input.keyboard.createCursorKeys();
        this.input.keyboard.on('keydown-ESC', () => {
            this.togglePause()
        });

        this.time.addEvent({delay: fireDelay, loop: true, callback: ()=>{
            this.shoot()
        }});
        this.scheduleSpawn(600);
    }

    burst(x,y, color, count, dist){
        for (let i =0; i< count; i++){
            const pieceColor = Array.isArray(color)?Phaser.Utils.Array.GetRandom(color) : color;
            const p = this.add.rectangle(x,y, 2,2, pieceColor);
            const angle = Math.random() * Math.PI * 2;
            const d = Phaser.Math.Between(6, dist);
            this.tweens.add({
                targets:p ,
                x: x + Math.cos(angle) * d,
                y: y + Math.sin(angle) * d,
                alpha: 0,
                duration: Phaser.Math.Between(250, 450),
                onComplete: () => p.destroy()
            });
        }
    }

    snapDustEffect(sprite,pixelColors){
        const left = sprite.x - sprite.width /2;
        const top = sprite.y - sprite.height /2;

        for (let pixelIndex = 0; pixelIndex < pixelColors.length; pixelIndex++){
            if (pixelColors[pixelIndex] === emptyPixel){
                continue;
            }

            const col = pixelIndex % gridNo;
            const row = Math.floor(pixelIndex / gridNo);
            const dustPixel = this.add.rectangle(
                left + col + 0.5, top+ row + 0.5, 1,1, pixelColors[pixelIndex]
            );

            const startingDelay = col *25 + Phaser.Math.Between(0,120);
            const driftDur = Phaser.Math.Between(1200, 2000);

            this.tweens.add({
                targets: dustPixel,
                x: dustPixel.x + Phaser.Math.Between(12,45),
                y: dustPixel.y - Phaser.Math.Between(6, 35),
                angle: Phaser.Math.Between(-90, 90),
                delay: startingDelay,
                duration: driftDur,
            });

            this.tweens.add({
                targets: dustPixel,
                alpha: 0,
                delay: startingDelay + driftDur + 0.5,
                duration: driftDur * 0.5,
                onComplete: ()=> {
                    dustPixel.destroy();
                }
            });
        }
    }

    togglePause(){
        if (this.over){
            return;
        }

        this.paused = !this.paused;

        if (this.paused){
            this.physics.pause();
            this.time.paused = true;

            const dim = this.add.rectangle(0,0,w,h,0x000000, 0.5 ).setOrigin(0).setDepth(50);
            const title = this.add.text(w/2, h/2 - 8, 'PAUSED', {
                fontFamily: 'monospace',  fontSize: '15px', fontStyle: 'bold', color: '#ffffff'
            }).setOrigin(0.5).setDepth(51);
            
            const hint = this.add.text(w/2, h/2 + 14, 'esc / tap to resume', {
                fontFamily: 'monospace', fontSize: '9px', color: '#d6341f'
            }).setOrigin(0.5).setDepth(51);

            const modifyShipBtn = this.add.text(w/2,h/2 + 40, 'modify ship (restart)', {
                fontFamily: 'monospace', fontSize: '10px', color: '#ffffff', backgroundColor: '#1212e6', padding: {
                    x:4, 
                    y:3
                }
            }).setOrigin(0.5).setDepth(51).setInteractive();


            modifyShipBtn.on('pointerdown', ()=> {
                this.time.paused = false;
                this.physics.resume();
                this.scene.start('Draw');
            });

            this.pauseUI = [dim, title, hint, modifyShipBtn];
        } else{
            this.physics.resume();
            this.time.paused = false;
            this.pauseUI.forEach((o)=> {
                o.destroy()
            });
            this.pauseUI = [];
        }
    }

    shoot(){
        if (this.over || !this.player.visible){
            return;
        }
        fireBullets(this);
        
    }

    scheduleSpawn(delay){
        this.time.delayedCall(delay, ()=> {
            if (this.over){
                return;
            }
            if (this.waveBreak){
                this.scheduleSpawn(200);
                return;
            }

            const isHeavy = Math.random() < currentHeavyOdds(this.wave);
            const iSniper = !isHeavy &&  countSniper(this) < sniperMaxAlive && Math.random() < currentSnipeOdds(this.wave);
            const zig = !isHeavy && !iSniper && Math.random() < currentZigOdds(this.wave);

            const texture = iSniper ? 'sniper' : (isHeavy ? 'heavy': (zig ? 'zig' : 'enemy'));
            const x = zig?Phaser.Math.Between(30,w-30): Phaser.Math.Between(10, w-10);
            const fallSpeed = isHeavy? currentSpeed(this.wave) * heavySpeed : currentSpeed(this.wave);
            const z = this.enemies.create(x, -10, texture).setVelocityY(fallSpeed);

            if (zig){
                z.zig = true;
                z.phase = 0;
                shotTimer(this, z);
            }
            if (isHeavy){
                giveHealth(z);
            }
            if (iSniper){
                makeSniper(this, z);
            }

            this.scheduleSpawn(currentSpawnDelay(this.wave));
        });
    }

    loseLife(hit){
        if (this.over){
            return;
        }
        if (hit&& isInvincible(this)){
            return;
        }
        if (hit){
            startInvincible(this);
        }

        if (hit && shieldActive(this)){
            this.burst(this.player.x, this.player.y, 0x4ee1ff ,6,14);
            this.shieldLeft = 0;
            this.shieldRing.setVisible(false);
            return;
        }

        this.lives--;
        this.showLives();
        this.cameras.main.shake(120, 0.01);

        if (this.lives <= 0){
            this.gameOver();
        }
    }

    showLives(){
        this.lifeIcons.forEach((icon) => {
            icon.destroy();
        });
        this.lifeIcons = [];

        for (let i =0; i< this.lives; i++){
            const icons = this.add.image(w-4-i * 13, 3, 'heart').setOrigin(1,0);
            this.lifeIcons.push(icons);
        }
    }

    gameOver(){
        console.log('current wave:', this.wave);
        this.over = true;
        this.shieldRing.setVisible(false);
        this.physics.pause();

        const shipPixels = loadingSprite() || [];
        const shipColors = shipPixels.filter((pixelColor) => 
            pixelColor !== emptyPixel
        );

        this.snapDustEffect(this.player,  shipPixels);
        
        this.cameras.main.shake(300, 0.05)
        this.player.setVisible(false);

        this.burst(this.player.x, this.player.y, shipColors .length ? shipColors:  0x4ee1ff, 35, 60);

        this.add.rectangle(0,0,w,h,0x000000, 0.6).setOrigin(0);

        const style = {
            fontFamily: 'monospace', fontSize: '15px', color: '#ffffff'
        };
        this.add.text(w/2, h/2 -16, 'GAME OVER', {...style, color: '#ff4d8d'}).setOrigin(0.5);
        this.add.text(w/2, h/2 + 4, 'score ' + this.score, style).setOrigin(0.5);
        
        const previosScore = loadBEST();
        const newScore = this.score > previosScore;

        if (newScore){
            saveBest(this.score);
        }

        if (this.wave > loadBestWave()){
            saveBestWave(this.wave);
        }

        const bestestText = this.add.text(w/2, h/2+20, newScore ? 'new best!' : 'best ' + previosScore, {
            ...style, fontSize: newScore ? '12px' : '10px', 
            fontStyle: newScore ? 'bold' : 'normal',
            color: newScore ? '#ffd700'  : '#7f8cc9'
        }).setOrigin(0.5)

        if (newScore){
            this.tweens.add({
                targets: bestestText,
                alpha: 0.15,
                duration: 250,
                yoyo: true,
                repeat: -1
            });
        }

        this.add.text(w/2, h/2 + 42, 'tap to retry', {
            ...style, fontSize: '10px', color: '#7f8cc9'
        }).setOrigin(0.5);

        const homeBtn = this.add.text(w/2, h/2 +65, 'homepage / redraw shit', {
            ...style, fontSize: '10px', color: '#ffffff', backgroundColor: '#23234a', padding: {
                x: 4, y:  3
            }
        }).setOrigin(0.5).setInteractive();

        this.time.delayedCall(400, () => {

            homeBtn.on('pointerdown', () => this.scene.start('Draw'));

            this.input.once('pointerdown', (pointer, tappedObjects)=> {
                if (tappedObjects.length === 0){
                    this.scene.restart({});
                }
            });
            this.input.keyboard.once('keydown-SPACE', ()=> this.scene.restart({}));
        });
    }

    update(time, delta){
        if (this.over || this.paused){
            return;
        }
        updateBackground(this, delta)
        updateInvicibility(this, delta);
        updatePowerUp(this, delta);

        if (this.cursors.left.isDown){
            this.targetX -= 2.5;
        }
        if (this.cursors.right.isDown){
            this.targetX += 2.5;
        }

        this.targetX = Phaser.Math.Clamp(this.targetX, 6, w - 6);
        this.player.x +=  (this.targetX - this.player.x) * moveEase;
        updateShield(this, delta);

        this.bullets.getChildren().forEach((b) => {
            if (b.y < -6 || b.x < -6 || b.x > w +6) {
                b.destroy();
            };
        });

        this.powerUps.getChildren().forEach((p) => {
            if(p.y > h + 8){
                p.destroy();
            }
        });
        
        this.enemies.getChildren().forEach((e) => {

            if(e.zig){
                e.phase += delta/300;
                e.setVelocityX(Math.cos(e.phase)*70)
                updateShooting(this, e, delta);
            }
            if (e.sniper){
                updateSniper(this, e, delta)
            }
            if (e.y > h + 8){
                e.destroy();
                this.loseLife(false);
            }
        });
        cleanupBullets(this);
        updateBoss(this, delta);
    }
}

new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'mainGame',
    backgroundColor: '#0b0b1a',
    pixelArt: true,
    roundPixels: true,
    antialias: false,
    scale:{
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: w,
        height: h,
    },
    physics: {
        default: 'arcade', arcade: {
            debug: false
        }
    },
    dom: {
        createContainer: true
    },
    scene: [Title, Name, Draw, Play],
});