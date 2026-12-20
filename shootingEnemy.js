function enemyShooting(scene){
    scene.enemyBullets = scene.physics.add.group();

    scene.physics.add.overlap(scene.player, scene.enemyBullets, (player, enemyBullet) => {
        enemyBullet.destroy();
        scene.loseLife(true);
    });
}

function shotTimer(enemy){
    enemy.shotCountdown = Phaser.Math.Between(enemyShotMin, enemyShotMax);
}

function updateShooting(scene, enemy, delta){
    enemy.shotCountdown -= delta;

    const isOnScreen = enemy.y > 0 && enemy.y < h-80;
    if (enemy.shotCountdown > 0 || !isOnScreen){
        return;
    }

    scene.enemyBullets.create(enemy.x, enemy.y + 6, 'enemyBullet').setVelocityY(enemyBulletSpeed);
    shotTimer(enemy);
}

function cleanupBullets(scene){
    scene.enemyBullets.getChildren().forEach((enemyBullet) => {
        if (enemyBullet.y > h + 6){
            enemyBullet.destroy();
        }
    });
}