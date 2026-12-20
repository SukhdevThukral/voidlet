const w = 180;
const h = 270;

const bestScoreKey = 'voidlet-best';

const totalLives = 3;
const fireDelay = 260;
const bulletSpeed = 260;

const enemySpeed = 32;
const spawnDelay = 900;
const spawnMin = 450;
const moveEase = 0.3;
const invincibleTime = 1500;
const enemyBulletSpeed = 90;
const enemyShotMin = 1500;
const enemyShotMax = 2800;

const sprites ={
    enemy: [9, 8, 0xff4d8d],
    bullet:[2,5,  0xffe14d],
    zig: [9,8, 0xb06bff],
    powerUp: [7,7, 0x59ff8a],
    enemyBullet: [3,6, 0xff8a3d],
};

function loadBEST(){
    try{
        return Number(localStorage.getItem(bestScoreKey) || 0);
    }

    catch{
        return 0;
    }
}

function saveBest(score){
    try{
        localStorage.setItem(bestScoreKey, score);
    }
    catch{}
}