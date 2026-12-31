function currentSnipeOdds(wave){
    if (wave < sniperWave){
        return 0;
    }
    return Math.min(sniperMaxChance, sniperChance + (wave - sniperWave) * sniperChanceAdd)
}

function countSniper(scene){
    return scene.enemies.getChildren().filter((enemy) =>
        enemy.active && enemy.sniper
    ).length;
}

function enemyPoints(enemy){
    if (enemy.sniper){
        return sniperPoints;
    }
    if (enemy.heavy){
        return heavyPoints;
    }
    return 1;
}

function makeCrosshair(scene, x,y){
    return scene.add.image(x,y, 'crosshair').setVisible(false);
}

function makeSniper(scene,sniper){
    sniper.sniper  = true;
    sniper.hitsLeft = sniperHealth;
    sniper.sniperState = 'entering';
    sniper.shotsFired = 0;
    sniper.strafeDirection = Math.random() < 0.5 ? -1 : 1;
    sniper.stateTimer = 0;
    sniper.setVelocity(0, sniperEnterSpeed);

    sniper.crosshair = makeCrosshair(scene, sniper.x, sniper.y + 20 );
    sniper.on('destroy', () => 
        sniper.crosshair.destroy()
    );
}

function startAiming(sniper, scene){
    sniper.sniperState = 'aiming';
    sniper.stateTimer = 0;
    sniper.crosshair.setPosition(scene.player.x, scene.player.y).setVisible(true).setAlpha(0.6);

}

function fireSniper(scene, sniper){
    const shot = scene.enemyBullets.create(sniper.x, sniper.y +8, 'enemyBullet');
    scene.physics.moveTo(shot,sniper.crosshair.x, sniper.crosshair.y, sniperSpeed);

    sniper.crosshair.setVisible(false);
    sniper.shotsFired++;
    sniper.sniperState = 'cooldown';
    sniper.stateTimer = 0;
}

function strafeSniper(sniper){
    if (sniper.x <= sniperedgeGap){
        sniper.strafeDirection = 1;

    } else if(sniper.x >= w - sniperedgeGap){
        sniper.strafeDirection = -1;
    }
    sniper.setVelocityX(sniper.strafeDirection * snipeStrafespeed);
}

function updateSniper(scene, sniper, delta){
    if (sniper.sniperState === 'entering'){
        if (sniper.y >= sniperHoverY){
            sniper.setVelocityY(0);
            startAiming(sniper, scene);
        }
        return;
    }

    if (sniper.sniperState === 'aiming'){
        sniper.stateTimer += delta;
        strafeSniper(sniper);
        const locked = sniper.stateTimer >= sniperAimTime - sniperLockTime;

        if (locked){
            sniper.crosshair.setAlpha(Math.floor(sniper.stateTimer / 60) % 2 === 0 ? 1 : 0.3)
        }

        if (sniper.stateTimer >= sniperAimTime){
            fireSniper(scene, sniper);
        }
        return;
    }

    if (sniper.sniperState === 'cooldown'){
        sniper.stateTimer += delta;
        strafeSniper(sniper);
        if (sniper.stateTimer >= sniperCooldown){
            if (sniper.shotsFired >= sniperShots){
                sniper.sniperState = 'leaving';
                sniper.setVelocity(0, -sniperEnterSpeed);
            } else {
                startAiming(sniper, scene);
            }
        }
        return;
    }

    if (sniper.sniperState === 'leaving' && sniper.y < -15){
        sniper.destroy();
    }
}