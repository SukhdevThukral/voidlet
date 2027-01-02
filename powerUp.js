function powerUp(scene){
    scene.tripleLeft = 0;
}

function updatePowerUp(scene, delta){
    if (scene.tripleLeft > 0){
        scene.tripleLeft -= delta;
    }
}

function fireBullets(scene){
    const x = scene.player.x;
    const y = scene.player.y - 8;

    if(scene.tripleLeft > 0){
        scene.bullets.create(x,y, 'bullet').setVelocity(-45, -bulletSpeed);
        scene.bullets.create(x,y, 'bullet').setVelocity(0, -bulletSpeed);
        scene.bullets.create(x,y, 'bullet').setVelocity(45, -bulletSpeed);
    } else {
        scene.bullets.create(x,y, 'bullet').setVelocityY(-bulletSpeed);
    }
}

function rollDrop(scene, enemy){
    const rolls = Math.random();
    const heartChances =(() => {
        if (scene.lives < totalLives){
            if (enemy.heavy){
                return heartHeavyOdds;
            } else {
                return heartOdds;
            }
        } else {
            return 0;
        }
    })();

    if (rolls < heartChances){
        return 'heart';
    }

    const tripleOdds = enemy.heavy ? tripleHeavyChance : tripleChance;
    if (rolls < heartChances + tripleOdds){
        return 'powerUp';
    }

    const shieldOdds = enemy.heavy ? shieldHeavyChance : shieldChance;
    if (rolls < heartChances + tripleOdds + shieldOdds){
        return 'shieldPickup'
    }
    return null;
}

function dropPickup(scene, x,y, kind){
    const pickingUp = scene.powerUps.create(x,y, kind).setVelocityY(40);
    pickingUp.kind = kind;
}

function collectPick(scene, pickingUp){
    scene.burst(pickingUp.x, pickingUp.y, sprites[pickingUp.kind][2], 6, 10);

    if (pickingUp.kind === 'heart'){
        scene.lives++;
        scene.showLives();
    } else if (pickingUp.kind === 'shieldPickup'){
        activateShield(scene)
    } else{
        scene.tripleLeft = tripleDuration;
    }
    pickingUp.destroy();
}