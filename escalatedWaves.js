function killClearance(wave){
    return firstWaveThresh + (wave - 1) * nextWaveAddition;
}

function waveStrength(wave){
    return Math.min(maxWave,wave) - 1
}

function currentSpeed(wave){
    return Math.min(maxSpeed, enemySpeed + waveStrength(wave) * speedWave);
}

function currentZigOdds(wave){
    if(wave< zigWave){
        return 0;
    }
    return Math.min(zigMax, zigChance + (wave - zigWave) * zigChangeAdd);
}

function currentSpawnDelay(wave){
    return Math.max(spawnMin, spawnDelay - waveStrength(wave) * spawnWaveCut);
}

function currentShotDelay(wave){
    const shrink = Math.max(shotFloor, 1 - waveStrength(wave) * shotShrinkWave);
    return Phaser.Math.Between(enemyShotMin * shrink, enemyShotMax * shrink);
}

function showWaveBanner(scene, wave){
    const waveBanner = scene.add.text(w/2, h/2 - 30, 'WAVE ' +  wave, {
        fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#ff2a2a'}).setOrigin(0.5).setDepth(40).setScale(0.5);

    scene.tweens.add({
        targets: waveBanner, scale: 3, duration: 250,  ease: 'Back.easeOut'
    });

    scene.tweens.add({
        targets: waveBanner, alpha: 0.3, delay: 250, duration: 90, yoyo: true, repeat:5
    })

    scene.tweens.add({
        targets: waveBanner, alpha: 0, delay: waveBreaktime - 500, duration :500, onComplete: () => waveBanner.destroy()
    });
}

function startWaveBreak(scene, nextWave){
    scene.waveBreak = true;
    scene.wave = nextWave;
    scene.killWave = 0;

    [...scene.enemies.getChildren()].forEach((enemy) => {
        scene.burst(enemy.x, enemy.y, enemyColor(enemy),6, 10);
        enemy.destroy();
    });

    [...scene.enemyBullets.getChildren()].forEach((enemyBullet) => enemyBullet.destroy());

    scene.cameras.main.shake(200,0.01);
    showWaveBanner(scene, nextWave);

    scene.time.delayedCall(waveBreaktime, () => {
        scene.waveBreak = false;
    });
}

function setupEscalation(scene, run){
    scene.wave = 1;
    scene.killWave = 0;
    scene.waveBreak = false;

    scene.boss = null;

    if(run && run.bossNext){
        scene.wave = run.wave;
        bossStart(scene);
        return;
    }
    startWaveBreak(scene, 1);
}

function registerKill(scene){
    if (scene.waveBreak){
        return;
    }

    scene.killWave++;

    if (scene.killWave >= killClearance(scene.wave)){
        if (scene.wave % bossWave === 0){
            BossDesg(scene);
            return;
        }
        startWaveBreak(scene, scene.wave + 1);
    }
}