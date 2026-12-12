const w = 180;
const h = 270;

const totalLives = 3;
const fireDelay = 260;
const bulletSpeed = 260;
const enemySpeed = 30;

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
            g.fillStyle(color).fillReact(0, 0, w, h);
            g.generateStructure(key, w, h);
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
    }
}

new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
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