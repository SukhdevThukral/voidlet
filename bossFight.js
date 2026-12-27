function redBanner(scene, label, finalScale, holdTime){
    const banner = scene.add.text(w/2, h/2 - 30, label, {
        fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#ff2a2a'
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
    redBanner(scene, 'BOSS INCOMING!', 2, 1800);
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
    scene.boss = boss;
    boss.playerVelocityX = 0;

    scene.bossBarBack = scene.add.rectangle(w/2 - barWidth/2,barY, barWidth, barHeight, 0x331111).setOrigin(0,0.5).setDepth(30);
    scene.bossBarFill = scene.add.rectangle(w/2 - barWidth/2,barY, barWidth, barHeight, 0xff2a2a).setOrigin(0,0.5).setDepth(31);
    scene.bossBarLabel = scene.add.text(w/2 - barWidth/2, barY - barHeight/2 - 1, 'HP', {
        fontFamily: 'monospace', fontSize: '8px', fontStyle: 'bold', color: '#ff2a2a'
    }).setOrigin(0,1).setDepth(31);

    scene.bossCollide = scene.physics.add.overlap(boss, scene.bullets, (bossSprite, bullet) => {
        hitBoss(scene, bossSprite, bullet);
    })
}

function hitBoss(scene, boss, bullet){
    bullet.destroy();
    if (!boss.active || !boss.arrived){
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
    scene.bossBarFill.setSize(barWidth * Math.max(0, boss.health / boss.maxHealth), barHeight);

    if (boss.health <= 0){
        defeatBoss(scene);
    }
}

function defeatBoss(scene){
    const boss = scene.boss;
    const bossColors = (loadingSprite(bossStorageKey) || []).filter((pixelColor) => 
        pixelColor !== emptyPixel
    );

    scene.burst(boss.x, boss.y, bossColors.length ? bossColors :0xff2a2a, 50,80);

    scene.cameras.main.shake(400, 0.05);
    scene.bossCollide.destroy();
    boss.destroy()
    scene.bossBarBack.destroy();
    scene.bossBarFill.destroy();
    scene.bossBarLabel.destroy();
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

    startWaveBreak(scene,  scene.wave + 1);
}

function bossLearn(scene, boss, delta){
    const sec = delta / 1000;
    const instVel = (scene.player.x - boss.lastPlayerX)/sec;
    boss.playerVelocityX = boss.playerVelocityX*0.9 + instVel * 0.1;
    boss.lastPlayerX = scene.player.x;
}

function bossPhase(scene, boss){
    const ratio = boss.health/boss.maxHealth;

    const newPhase = ratio>0.65 ? 1: (ratio > 0.35 ? 2: 3);
    if (newPhase === boss.phase){
        return;
    }
    boss.phase = newPhase;
    scene.cameras.main.shake(200, 0.015);

    scene.burst(boss.x, boss.y,0xff2a2a,  12,30);
}

function incomingShots(scene, boss){
    return scene.bullets.getChildren().find((bullet) => {
        const belowBoss =  bullet.y > boss.y;
        const alignedBoss = Math.abs(bullet.x - boss.x) < 14;
        const closeBoss = bullet.y - boss.y < 80;
        return belowBoss && closeBoss && alignedBoss;
    });
}

function bossAim(scene,boss, targetX, targetY, spread){
    const angle = Math.atan2(targetY - boss.y, targetX - boss.x) + spread;
    const bullet = scene.enemyBullets.create(boss.x, boss.y + 14, 'enemyBullet');

    bullet.setVelocity(Math.cos(angle) * bossBulletSpeed, Math.sin(angle) * bossBulletSpeed);
}

function bossVolley(scene, boss){
    const player = scene.player;
    const travelSec = Math.max(0.2, (player.y - boss.y) / bossBulletSpeed);
    const lead = Phaser.Math.Clamp(boss.playerVelocityX * travelSec, -40, 40);
    const predictionX = Phaser.Math.Clamp(player.x + lead, 6, w-6);
    
    bossAim(scene, boss, predictionX, player.y, 0);

    if (boss.phase === 2){
        bossAim(scene, boss, predictionX, player.y, -0.25);
        bossAim(scene, boss, predictionX, player.y, 0.25);
    }
    if (boss.phase >= 3){
        bossAim(scene, boss, predictionX, player.y, -0.4);
        bossAim(scene, boss, predictionX, player.y, 0.4);
    }
}

function updateBoss(scene,delta){
    const boss = scene.boss;
    if (!boss || !boss.active){
        return;
    }

    const sec = delta/1000;

    if (!boss.arrived){
        boss.y += bossEntersPEED * sec;
        if (boss.y >= bossTopY){
            boss.y = bossTopY;
            boss.arrived = true;
        }
        return;
    }

    bossLearn(scene, boss, delta);
    bossPhase(scene, boss);
    boss.y = bossTopY + Math.sin(scene.time.now/450) * 3;

    boss.dodgeCooldown -= delta;
    if (boss.dodgeLeft>0){
        boss.dodgeLeft -= delta;
        boss.x += boss.dodgeDirection * bossDodge * sec;
    } else{
        const threats = incomingShots(scene, boss);
        if (threats && boss.dodgeCooldown <= 0){
            boss.dodgeDirection = boss.x >= threats.x ? 1:-1;
            if (boss.x < 30){
                boss.dodgeDirection = 1;
            }

            if(boss.x > w - 30) {
                boss.dodgeDirection = -1;
            }
            boss.dodgeLeft = bossDodgeTime;
            boss.dodgeCooldown = cooldownDodge;
        }

        const step = bossMaxSpeed * bossPhaseSpeed[boss.phase-1] * sec;
        boss.x += Phaser.Math.Clamp(scene.player.x - boss.x, -step, step);
    }
    boss.x = Phaser.Math.Clamp(boss.x, 18, w-18);

    boss.shotCountdown -= delta;
    if (boss.shotCountdown <= 0){
        bossVolley(scene, boss);
        boss.shotCountdown = shotDelay[boss.phase - 1];
    }
}
