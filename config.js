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

const heavyHealth = 3;
const heavyWave = 3;
const heavyChance = 0.1;
const heavyChanceAdd = 0.02;
const heavyMax = 0.25;
const heavySpeed = 0.6;
const heavyPoints = 2;

const shieldDuration = 6000;
const shieldWarning = 1500;

const sprites ={
    enemy: [9, 8, 0x8a7468],
    bullet:[2,5,  0xffe14d],
    zig: [9,8, 0xb06bff],
    powerUp: [7,7, 0x59ff8a],
    heart: [8,8, 0xff3355],
    enemyBullet: [3,6, 0xff8a3d],
    heavy: [14,12, 0xb04a2f],
    sniper: [12,10, 0xff2a2a],
    crosshair: [9, 9, 0xff2a2a],
    shieldPickup: [11, 11, 0x4ee1ff],
    bomb: [11,11,0x5a5a7a],
};

const shieldChance = 0.02;
const shieldHeavyChance = 0.08;

const bombChance = 0.019;
const bombHeavyChance = 0.05;

const tripleChance = 0.02;
const tripleHeavyChance = 0.2;

const heartOdds = 0.02;
const heartHeavyOdds = 0.15;

const tripleDuration = 7000;
const firstWaveThresh = 15;
const nextWaveAddition = 5;
const waveBreaktime = 2200;
const maxWave = 8;
const speedWave = 4;
const maxSpeed = 80;
const zigWave = 2;
const zigChance = 0.3;
const zigChangeAdd = 0.05;
const zigMax = 0.6;
const spawnWaveCut = 60;
const shotShrinkWave = 0.05;
const shotFloor = 0.45

const sniperWave = 5;
const sniperChance = 0.035;
const sniperChanceAdd = 0.01;
const sniperMaxChance = 0.1;
const sniperMaxAlive = 1;
const sniperHealth = 4;
const sniperPoints = 3;
const sniperEnterSpeed =  70;
const sniperHoverY = 35;
const sniperTrackSpeed = 45;
const sniperAimTime = 1400;
const sniperLockTime  = 450;
const sniperCooldown = 1100;
const sniperSpeed = 300;
const sniperShots = 5;
const bestWaveKey = 'voidlet-best-wave';

function loadBestWave(){
    try{
        return Number(localStorage.getItem(bestWaveKey) || 0);
    } catch{
        return 0;
    }
}
 
function saveBestWave(wave){
    try{
        localStorage.setItem(bestWaveKey ,wave);
    } catch{}
}

const snipeStrafespeed = 35;
const sniperedgeGap = 8;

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

//boss fight consts

const bossWave = 4;
const bossStorageKey = 'voidlet-boss';
const bossScale = 2;
const bossHealth = 60;
const bossHealthFight = 30;
const bossTopY = 40;
const bossEntersPEED = 60;
const bossPhaseSpeed = [1,1.25,1.5];
const bossDodge = 110;
const bossDodgeTime = 220;
const bossBulletSpeed = 90;
const bossMaxSpeed = 60;
const cooldownDodge = 700;
const shotDelay = [1400,1150,950];
const bossPoints = 50; 
const barWidth = 90;
const barHeight = 8;
const barY = 26;