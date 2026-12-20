function invincibleSetup(scene){
    scene.invincibleLeft = 0;
}

function isInvincible(scene){
    return scene.invincibleLeft > 0;
}

function startInvincible(scene){
    scene.invincibleLeft = invincibleTime;
}

function updateInvicibility(scene, delta){
    if (scene.invincibleLeft <= 0){
        return;
    }

    scene.invincibleLeft -= delta;

    const dimPhase = scene.invincibleLeft > 0 && Math.floor(scene.invincibleLeft / 100) % 2 ===1;
    scene.player.setAlpha(dimPhase ? 0.25 : 1);
}