function shieldSetup(scene){
    scene.shieldLeft = 0;
    scene.shieldRing = scene.add.image(0,0, 'shieldRing').setVisible(false).setDepth(2);
}

function activateShield(scene){
    scene.shieldLeft = shieldDuration;
    scene.shieldRing.setPosition(scene.player.x, scene.player.y).setVisible(true).setAlpha(0.8);
}

function shieldActive(scene){
    return scene.shieldLeft > 0;
}

function updateShield(scene, delta){
    if (scene.shieldLeft <= 0){
        return;
    }

    scene.shieldLeft -= delta;
    scene.shieldRing.setPosition(scene.player.x, scene.player.y);

    if (scene.shieldLeft <= 0){
        scene.shieldRing.setVisible(false);
        return;
    }

    if (scene.shieldLeft < shieldWarning){
        scene.shieldRing.setAlpha(Math.floor(scene.shieldLeft / 100) % 2 === 0 ? 1 : 0.25);
    } else{
        scene.shieldRing.setAlpha(0.8)
    }
}