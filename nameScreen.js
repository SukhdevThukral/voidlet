const nameKey = 'voidlet-name';
const deviceKey = 'voidlet-device';
const nameLeng = 12;

function loadName(){
    try{
        return localStorage.getItem(nameKey);
    } catch {
        return null;
    }
}

function saveName(playerName){
    try{
        localStorage.setItem(nameKey, playerName);
    } catch {

    }
}

function fetchDeviceID(){
    try{
        let deviceID = localStorage.getItem(deviceKey);
        return deviceID;
    }catch{
        return 'guest';
    }
}

function randomName(){
    return 'Void'+ Phaser.Math.Between(100,999);
}

function cleanName(rawName){
    
}