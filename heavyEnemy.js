function currentHeavyOdds(wave){
    if (wave<heavyWave){
        return 0;
    }
    return Math.min(heavyMax, heavyChance + (wave-heavyWave) * heavyChanceAdd);
}

function giveHealth(enemy){
    enemy.heavy = true;
    enemy.hitsLeft = heavyHealth;
}

function heavySurvival(scene, heavy){
    heavy.hitsLeft--;
    if (heavy.hitsLeft <=0){
        return false;
    }

    scene.burst(heavy.x, heavy.y + 4, 0xffffff, 3, 8);
    heavy.setAlpha(0.4);
    scene.time.delayedCall(70, () => {
        if (heavy.active){
            heavy.setAlpha(1);
        }
    });
    return true;
}

function enemyColor(enemy){
    if (enemy.heavy){
        return sprites.heavy[2];
    }
    return enemy.zig ? sprites.zig[2]:sprites.enemy[2];
}