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
    let deviceID = localStorage.getItem(deviceKey);
    if (!deviceID){
        deviceID = window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36)
        localStorage.setItem(deviceKey, deviceID);
    }
    return deviceID;
}

function randomName(){
    return 'Void'+ Phaser.Math.Between(100,999);
}

class Name extends Phaser.Scene{
    constructor(){
        super('Name');
    }

    create(){
        this.add.text(w/2, 70, 'YOUR ALIAS!', {
            fontFamily: 'monospace', fontStyle: 'bold', color: '#4ee1ff'
        }).setOrigin(0.5);

        const nameInput = this.add.dom(w/2, 105, 'input', 
        'width: 110px; font-size: 8px; background: #12122b; text-align: center; color:  #ffffff; border: 1px solid #4ee1ff; letter-spacing: -0.5px; line-height: 3px; padding: 3px; font-family: "Press Start 2P", monospace;')

        nameInput.node.value = loadName() || randomName();
        nameInput.node.maxLength = nameLeng;

        const makeBtn =(centerX, centerY, label, onPress) => {
            const btnLabel = this.add.text(centerX, centerY, label, {
                fontFamily: 'monospace', fontSize: '10px', color: '#ffffff', backgroundColor: '#1596ff', padding: {
                    x: 4,
                    y: 3
                }
            }).setOrigin(0.5).setInteractive();
            btnLabel.on('pointerdown', onPress);
            return btnLabel;
        };

        makeBtn(w/2, 140, 'random name', ()=> {
            nameInput.node.value = randomName();
        });

        const goON = () => {
            const chosenName = nameInput.node.value.trim() || randomName();
            saveName(chosenName);
            this.scene.start('Draw');
        };

        makeBtn(w/2, 190, 'CONTINUE', goON).setFontSize('15px').setColor('#59ff8a');

        nameInput.node.addEventListener('keydown', (keyEvent) => {
            if (keyEvent.key === 'Enter'){
                goON();
            }
        });
    }
}