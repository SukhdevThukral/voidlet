function enemyShooting(scene){
    scene.enemyBullets = scene.physics.add.group();

    scene.physics.add.overlap(scene.player, scene.enemyBullets, (player, enemyBullet) => {
        enemyBullet.destroy();
        scene.loseLife(true);
    });
}

function shotTimer(scene, enemy){
    enemy.shotCountdown = currentShotDelay(scene.wave);
}

function updateShooting(scene, enemy, delta){
    enemy.shotCountdown -= delta;

    const isOnScreen = enemy.y > 0 && enemy.y < h-80;
    if (enemy.shotCountdown > 0 || !isOnScreen){
        return;
    }

    scene.enemyBullets.create(enemy.x, enemy.y + 6, 'enemyBullet').setVelocityY(enemyBulletSpeed);
    shotTimer(scene, enemy);
}

function cleanupBullets(scene){
    scene.enemyBullets.getChildren().forEach((enemyBullet) => {
        const offScreen =  enemyBullet.y > h + 6 || enemyBullet.y < -6 || enemyBullet.x < -6 || enemyBullet.x > w +6;
        if (offScreen){
            enemyBullet.destroy();
        }
    });
}