const bombRadius = 110;

function bombSetup(scene){
}

function explodeBomb(scene){
    const x = scene.player.x;
    const y = scene.player.y;

    scene.burst(x,y, [0xff2a2a, 0xffa51e, 0xffe14e], 40, bombRadius);
    scene.cameras.main.shake(250,0.02);

    scene.enemies.getChildren().slice().forEach((e)=> {
        if (Phaser.Math.Distance.Between(x,y, e.x, e.y) > bombRadius){
            return;
        }

        scene.burst(e.x, e.y, enemyColor(e), 6,10 );
        scene.score += enemyPoints(e);
        e.destroy();
        registerKill(scene);
    })

    scene.scoreText.setText(scene.score);
    scene.loseLife(true);
}