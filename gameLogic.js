const w = 180;
const h = 270;

const totalLives = 3;
const fireDelay = 260;
const bulletSpeed = 260;
const enemySpeed = 30;
const spawnDelay = 900;
const spawnMin = 450;
const moveEase = 0.3;

const sprites ={
    ship:[9, 8, 0x4ee1ff],
    enemy: [9, 8, 0xff4d8d],
    bullet:[2,5,  0xffe14d]
};

class Play extends Phaser.Scene{
    constructor(){super('Play');}

    create(){
        this.score = 0;
        this.lives = totalLives;

        this.over = false;

        Object.entries(sprites).forEach(([key, [w,h,color]]) => {
            if(this.textures.exists(key)){
                return;
            }
            const g = this.make.graphics({
                add: false
            });
            g.fillStyle(color).fillRect(0, 0, w, h);
            g.generateTexture(key, w, h);
            g.destroy();
        });

        this.player = this.physics.add.image(w/2, h-24, 'ship');
        this.targetX = this.player.x;

        this.bullets = this.physics.add.group();
        this.enemies = this.physics.add.group();

        this.physics.add.overlap(this.bullets, this.enemies, (bullet, enemy) => {
            bullet.destroy();
            enemy.destroy();
            this.score++;
            this.scoreText.setText(this.score);
        });

        this.physics.add.overlap(this.player, this.enemies, (player, enemy) => {
            enemy.destroy();
            this.loseLife();
        });

        const style = {
            fontFamily: 'monospace', fontSize: '10px', color: '#ffffff'
        };

        this.scoreText = this.add.text(4, 3, '0', style);
        this.livesText = this.add.text(w-4, 3, '', {
            ...style, color: '#ff4d8d'
        }).setOrigin(1,0);

        this.showLives();

        this.input.on('pointermove', (p)=>{
            this.targetX = p.x;
            this.targetX = p.x;
        });

        this.cursors = this.input.keyboard.createCursorKeys();

        this.time.addEvent({delay: fireDelay, loop: true, callback: ()=>{
            this.shoot()
        }});
        this.scheduleSpawn(600);
    }

    shoot(){
        if (this.over){
            return;
        }
        this.bullets.create(this.player.x, this.player.y - 8, 'bullet').setVelocityY(-bulletSpeed);
    }

    scheduleSpawn(delay){
        this.time.delayedCall(delay, ()=> {
            if (this.over){
                return;
            }
            const x = Phaser.Math.Between(8, w - 8);
            this.enemies.create(x, -8, 'enemy').setVelocityY(enemySpeed);

            this.scheduleSpawn(Math.max(spawnMin, spawnDelay - this.score*6));
        });
    }

    loseLife(){
        if (this.over){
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
        this.livesText.setText('♡'.repeat(Math.max(0, this.lives)));
    }

    gameOver(){
        this.over = true;
        this.physics.pause();
        this.add.rectangle(0,0,w,h,0x000000, 0.6).setOrigin(0);

        const style = {
            fontFamily: 'monospace', fontSize: '15px', color: '#ffffff'
        };
        this.add.text(w/2, h/2 -16, 'GAME OVER', {...style, color: '#ff4d8d'}).setOrigin(0.5);
        this.add.text(w/2, h/2 + 4, 'score ' + this.score, style).setOrigin(0.5);
        this.add.text(w/2,h/2 + 30,  'tap to retry', {
            ...style, fontSize: '10px', color: '#7f8cc9'
        }).setOrigin(0.5);

        this.time.delayedCall(400, () => {
            this.input.once('pointerdown', ()=> this.scene.restart());
            this.input.keyboard.once('keydown-SPACE', ()=> this.scene.restart());
        });
    }

    update(){
        if (this.over){
            return;
        }

        if (this.cursors.left.isDown){
            this.targetX -= 2.5;
        }
        if (this.cursors.right.isDown){
            this.targetX += 2.5;
        }

        this.targetX = Phaser.Math.Clamp(this.targetX, 6, w - 6);
        this.player.x +=  (this.targetX - this.player.x) * moveEase;

        this.bullets.getChildren().forEach((b) => {
            if (b.y < -6) b.destroy();
        });
        this.enemies.getChildren().forEach((e) => {
            if (e.y > h + 8){
                e.destroy();
                this.loseLife();
            }
        });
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
    scene: [Play],
});