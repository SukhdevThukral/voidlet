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
    let limit = 0;

    if (scene.lives < totalLives){
        limit += enemy.heavy ? heartHeavyOdds : heartOdds;
        if (rolls < limit){
            return 'heart';
        }
    }

    limit += enemy.heavy ? tripleHeavyChance : tripleChance;
    if (rolls < limit){
        return 'powerUp'
    }

    limit += enemy.heavy ? shieldHeavyChance : shieldChance;
    if (rolls < limit) {
        return 'shieldPickup';
    }

    limit += enemy.heavy ? bombHeavyChance : bombChance;
    if (rolls < limit){ 
        return 'bomb';
    }

    return null;
}

function dropPickup(scene, x,y, kind){
    const pickingUp = scene.powerUps.create(x,y, kind).setVelocityY(40);
    pickingUp.kind = kind;

    if (kind === 'bomb'){
        pickingUp.setScale(0.5);
    }
}

function collectPick(scene, pickingUp){
    
    scene.burst(pickingUp.x, pickingUp.y, sprites[pickingUp.kind][2], 6, 10);

    if (pickingUp.kind === 'heart'){
        scene.lives++;
        scene.showLives();
    } else if (pickingUp.kind === 'shieldPickup'){
        activateShield(scene)
    } else if (pickingUp.kind === 'bomb'){
        explodeBomb(scene);
    } else{
        scene.tripleLeft = tripleDuration;
    }
    pickingUp.destroy();
}