function redBanner(scene, label, finalScale, holdTime){
    const banner = scene.add.text(w/2, h/2 - 30, label, {
        fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '##ff2a2a'
    }).setOrigin(0.5).setDepth(40).setScale(0.5);

    scene.tweens.add({
        targets: banner,
        scale: finalScale,
        duration: 250,
        ease: 'Back.easeOut'
    });

    scene.tweens.add({
        targets: banner,
        alpha: 0.3,
        delay: 250,
        duration: 90,
        yoyo: true,
        repeat: 5
    });

    scene.tweens.add({
        targets: banner, alpha: 0, delay: holdTime -500, duration: 500, onComplete: () => {
            banner.destroy();
        }
    });
}

function BossDesg(scene){
    scene.waveBreak = true;
    [...scene.enemies.getChildren()].forEach((enemy) => {
        scene.burst(enemy.x, enemy.y, enemyColor(enemy), 6 , 10);
        enemy.destroy();
    });

    [...scene.enemyBullets.getChildren()].forEach((enemyBullet) => {
        enemyBullet.destroy();
    });

    scene.cameras.main.shake(200,0.01);
    redBanner(scene, 'BOSS AHEAD !!', 2, 1600);

    scene.time.delayedCall(1600, ()=> {
        scene.scene.start('Draw', {
            mode: 'boss',
            run: {
                score: scene.score, lives: scene.lives, wave: scene.wave
            }
        });
    });
}

function bossStart(scene){
    scene.waveBreak = true;
    redBanner(scene, 'BOSS', 3, 1800);
    scene.time.delayedCall(1800, () => {
        spawnBoss(scene);
    });
}

function spawnBoss(scene){
    const fightNum = Math.floor(scene.wave / bossWave);
    const maxHealth = bossHealth + (fightNum - 1) * bossHealthFight;

    const boss = scene.physics.add.image(w/2, -90, 'boss').setScale(bossScale).setFlipY(true).setDepth(5);
    boss.body.setSize(12,12);
    boss.maxHealth = maxHealth;
    boss.health = maxHealth;
    boss.phase = 1;
    boss.arrived = false;
    boss.shotCountdown = 1200;
    boss.dodgeCooldown = 0;
    boss.dodgeLeft = 0;
    boss.dodgeDirection = 1;
    boss.lastPlayerX = scene.player.x;

    boss.zoneTime = [0, 0,0];
    scene.boss = boss;
    boss.playerVelocityX = 0;

    scene.bossBarBack = scene.add.rectange(w/2 - bossBarWidth/2,20, bossBarWidth,4, 0x331111).setOrigin(0,0.5).setDepth(30);
    scene.bossBarFill = scene.add.rectange(w/2 - bossBarWidth/2,20, bossBarWidth,4, 0xff2a2a).setOrigin(0,0.5).setDepth(31);

    scene.bossCollide = scene.physics.add.overlap(boss, scene.bullets, (bossSprite, bullet) => {
        hitBoss(scene, bossSprite, bullet);
    })
}

function hitBoss(scene, boss, bullet){
    bullet.destroy();
    if (!boss.arrived){
        return;
    }

    boss.health--;
    scene.burst(bullet.x, bullet.y, 0xffe14d, 2, 8);
    boss.setAlpha(0.5);
    scene.time.delayedCall(60, () => {
        if (boss.active){
            boss.setAlpha(1);
        }
    });
    scene.bossBarFill.width = bossBarWidth * Math.max(0, boss.health / boss.maxHealth);

    if (boss.health <= 0){
        defeatBoss(scene);
    }
}

function defeatBoss(scene){
    const boss = scene.boss;
    const bossColors = (loadingSprite(bossStorageKey) || []).filter((pixelColor) => {
        pixelColor !== emptyPixel
    });

    scene.burst(boss.x, boss.y, bossColors.length ? bossColors :0xff2a2a, 50,80);

    scene.cameras.main.shake(400, 0.05);
    scene.bossCollide.destroy();
    boss.destroy()
    scene.bossBarBack.destroy();
    scene.bossBarFill.destroy();
    scene.boss = null;

    [...scene.enemyBullets.getChildren()].forEach((enemyBullet) => {
        enemyBullet.destroy();
    });

    scene.score += bossPoints;
    scene.scoreText.setText(scene.score);
    if(scene.lives < totalLives){
        scene.lives++;
        scene.showLives();
    }

    startWaveBreak(scene,  scene.wav + 1);
}
