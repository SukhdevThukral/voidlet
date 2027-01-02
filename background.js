const planetKeys = ['planetMoon', 'planetNeptune', 'planetJupiter', 'planetSaturn'];
const planetSpeed = 14;
const planetDelayMin = 3000;
const planetDelayMax = 9000;

const cloudKeys = ['cloudBig', 'cloudMid', 'cloudWisp', 'cloudTiny'];
const cloudSpeed = 20;
const cloudAlpha = 0.65;
const planetAlpha = 0.5;
const cloudDelayMin = 2500;
const cloudDelayMax = 7000;

function setupBackground(scene){
    scene.starsFar = scene.add.tileSprite(0,0,w,h, 'starsFar').setOrigin(0).setDepth(-30).setAlpha(0.5);
    scene.starsNear = scene.add.tileSprite(0,0,w,h, 'starsNear').setOrigin(0).setDepth(-10).setAlpha(0.5);
    scene.starsFar.setTileScale(2);
    scene.starsNear.setTileScale(2);

    scene.planet = null;
    scene.planetWait = Phaser.Math.Between(1500,4000);

    scene.cloud = null;
    scene.cloudWait = Phaser.Math.Between(4000, 8000);
}

function spawnPlanet(scene){
    const loadedPlanets = planetKeys.filter((planetKey) => scene.textures.exists(planetKey));
    if(loadedPlanets.length === 0){
        return;
    }

    const planetKey = Phaser.Utils.Array.GetRandom(loadedPlanets);
    const planet = scene.add.image(Phaser.Math.Between(24,w-24),0, planetKey).setDepth(-20).setAlpha(planetAlpha);

    planet.y = -planet.height / 2;
    scene.planet = planet;
}

function spawnCloud(scene){
    const loadedClouds = cloudKeys.filter((cloudKey) => scene.textures.exists(cloudKey));
    if (loadedClouds.length === 0){
        return;
    }

    const cloudKey = Phaser.Utils.Array.GetRandom(loadedClouds);
    const cloud = scene.add.image(Phaser.Math.Between(0,w),0,cloudKey).setDepth(-5).setAlpha(cloudAlpha);

    cloud.y = -cloud.height / 2;
    cloud.setFlipX(Math.random() < 0.5);
    scene.cloud = cloud;
}

function updateBackground(scene, delta){
    const secs = delta / 1000;
    scene.starsFar.tilePositionY -= 9 * secs;
    scene.starsNear.tilePositionY -= 24 * secs;

    if (scene.planet){
        scene.planet.y += planetSpeed * secs;
        if (scene.planet.y > h + scene.planet.height / 2){
            scene.planet.destroy();
            scene.planet=null;
            scene.planetWait = Phaser.Math.Between(planetDelayMin, planetDelayMax);
        }
    } else{
        scene.planetWait -= delta;
        if (scene.planetWait <= 0){
            spawnPlanet(scene);
        }
    }

    if (scene.cloud){
        scene.cloud.y += cloudSpeed * secs;
        if (scene.cloud.y > h + scene.cloud.height /2){
            scene.cloud.destroy();
            scene.cloud = null;
            scene.cloudWait = Phaser.Math.Between(cloudDelayMin, cloudDelayMax);
        }
    } else{
        scene.cloudWait -= delta;
        if (scene.cloudWait <= 0){
            spawnCloud(scene);
        }
    }
}