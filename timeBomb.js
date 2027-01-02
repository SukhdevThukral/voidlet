const bombDelay = 15000;
const bombSpeed = 40;
const bombRadius = 60;

function bombSetup(scene){
    scene.time.addEvent({
        delay: bombDelay, loop: true, callback: () =>  dropBomb(scene)
    });
}

function dropBomb(scene){
    if (scene.over || scene.paused || scene.waveBreak){
        return;
    }
    const x = Phaser.Math.Between(20,w-20);
    const b = scene.powerUps.create(x,-12, 'bomb');
    b.setVelocityY(bombSpeed);
    b.bomb = true;
}

function explodeBomb(scene){
    const x = scene.player.x;
    const y = scene.player.y;

    scene.burst(x,y, [], 40, bombRadius);
    scene.cameras.main.shake(250,0.02);

    scene.enemies.getChildren().slice().forEach((e)=> {
        if (Phaser.Math.Distance.Between(x,y, e.x, e.y) > bombRadius){
            return;
        }

        scene.burst(e.x, e.y, enemyColor(e), 6,10 );
        scene.score += enemyPoints(e);
        registerKill(scene);
        e.destroy();
    })
}