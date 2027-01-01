const gridNo = 16;
const cellSize = 8;
const emptyPixel = -1
const createdSprite = 'voidlet-sprite';
const palette = [0xffffff, 0x4ee1ff, 0xff4d8d, 0xffe14d, 0x59ff8a, 0xb06bff, 0xff8a3d, 0x7f8cc9,
    0xff2a2a, 0x3a6fd2, 0x1a1a5a, 0xa8ffc4, 0xff2dd1, 0xc8683a, 0xffd700, 0x000000];

const paletteScore = [0,0,0,0,0,0,0,0, 20, 40, 60, 80, 100, 120, 160, 200];

const paletteSeenKey = 'voidlet-colors-seen';
const swatchRow = 8;

function loadingSprite(storageKey = createdSprite){
    try{
        const savedPixs = JSON.parse(localStorage.getItem(storageKey));
        if (Array.isArray(savedPixs) && savedPixs.length === gridNo * gridNo){
            return savedPixs;
        }
    }
    catch{}
    return null;
}

function savingSprite(pixelColor, storageKey = createdSprite){
    try{
        localStorage.setItem(storageKey, JSON.stringify(pixelColor));
    }
    catch{}
}

function shipTexture(scene, pixelColor, textureName = 'ship'){
    if (scene.textures.exists(textureName)){
        scene.textures.remove(textureName);
    }

    const shipGraphics = scene.make.graphics({add: false});
    pixelColor.forEach((color, pixelIndex) => {
        if (color  !== emptyPixel){
            shipGraphics.fillStyle(color);
            shipGraphics.fillRect(pixelIndex %  gridNo, Math.floor(pixelIndex / gridNo), 1,1);
        }
    });
    shipGraphics.generateTexture(textureName, gridNo, gridNo);
    shipGraphics.destroy();
}


class Draw extends Phaser.Scene{
    constructor(){
        super('Draw');
    }

    init(data){
        this.mode = data && data.mode?data.mode :'ship';
        this.run = data && data.run ? data.run : null;
    }

    create(){
        const bossPres = this.mode === 'boss';
        const storageKey = bossPres?bossStorageKey : createdSprite;
        const textureName  = bossPres ? 'boss' : 'ship';

        this.pixelColor = loadingSprite(storageKey) || (bossPres ? loadingSprite(): null) || new Array(gridNo * gridNo).fill(emptyPixel);
        this.activeColor = palette[1];
        this.mirrorOn = true;
        this.cellRects = [];

        const scoreUnlocks = Math.max(loadBEST(), this.run ? this.run.score:0);
        const colorUnlocked = (swatchIndex) => scoreUnlocks >= paletteScore[swatchIndex];
        

        const gridLeft = (w- gridNo * cellSize) / 2;
        const gridTop = 26;

        this.add.text(w/2, 12, bossPres ? 'DESIGN YOUR BOSS' : 'DRAW YOUR SPACESHIT', {
            fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: bossPres ? '#ff2a2a' : '#4ee1ff'
        }).setOrigin(0.5);

        for (let pixelIndex = 0; pixelIndex < this.pixelColor.length; pixelIndex++){
            const col = pixelIndex % gridNo;
            const row  = Math.floor(pixelIndex/gridNo);
            const  cellRect = this.add.rectangle(
                gridLeft + col * cellSize, gridTop + row * cellSize,
                cellSize, cellSize, 0x000000
            ).setOrigin(0);
            this.cellRects.push(cellRect);
            this.redraw(pixelIndex)
        }

        const swatchSize  = 10;
        const swatchGap = 3;
        const rowWidth = swatchRow * swatchSize + (swatchRow - 1)* swatchGap;
        const paletteLeft = (w - rowWidth)/2;
        const paletteTop = 160;
        const swatchrowGap = 15;

        this.colorSwatch = palette.map((swatchColor, swatchIndex) => {
            const swatchX = paletteLeft + (swatchIndex % swatchRow) * (swatchSize + swatchGap);
            const swatchY = paletteTop + Math.floor(swatchIndex / swatchRow) * swatchrowGap;
            const swatch = this.add.rectangle(swatchX, swatchY, swatchSize, swatchSize, swatchColor).setOrigin(0).setInteractive();

            if (!colorUnlocked(swatchIndex)){
                swatch.setAlpha(0.5);
                this.add.rectangle(swatchX+5, swatchY +3, 4,4).setStrokeStyle(1,0x9aa0c8)
                this.add.rectangle(swatchX+5, swatchY+7, 6,4,0x9aa0c8 );
            }

            swatch.on('pointerdown', () => {
                if (!colorUnlocked(swatchIndex)){
                    this.hintText.setText('unlocks at ' + paletteScore[swatchIndex] + ' pts').setColor('#ffe14d');
                    return;
                }
                this.activeColor  = swatchColor;
                this.highlightActive();
            });
            return swatch;
        });

        const makeBtn = (centerX, centerY , label, onPress, eventName = 'pointerdown') => { 
            const btnLabel = this.add.text(centerX, centerY, label, {
                fontFamily: 'monospace', fontSize: '10px', color: '#ffffff', backgroundColor: '#23234a',
                padding: {
                    x: 4, y:3
                }
            }).setOrigin(0.5).setInteractive();
            btnLabel.on(eventName, onPress);
            return btnLabel;
        };

        const btnSpacing = 62;
        const btnRowTop = 198;

        this.eraseBtn = makeBtn(w/2 - btnSpacing, btnRowTop, 'erase', () => {
            this.activeColor = emptyPixel;
            this.highlightActive();
        })

        this.mirrorBtn = makeBtn(w/2, btnRowTop,  'mirror: on',  ()=> {
            this.mirrorOn = !this.mirrorOn;
            this.mirrorBtn.setText('mirror: ' + (this.mirrorOn ? 'on' : 'off'));
        });

        makeBtn(w/2 + btnSpacing, btnRowTop, 'clear', () => {
            this.pixelColor.fill(emptyPixel);
            this.cellRects.forEach((cellRect, pixelIndex) => this.redraw(pixelIndex));
        });

        this.hintText = this.add.text(w/2, 254, bossPres ? 'you gotta fight this bigman' : 'tap / drag to paint', {
            fontFamily: 'monospace', fontSize: '10px', color: '#7f8cc9'
        }).setOrigin(0.5);

        const unlockedCount = paletteScore.filter((neededScore) => scoreUnlocks >= neededScore).length;

        const freeColorCount = paletteScore.filter((neededScore)=> neededScore === 0).length;

        let seenCount = freeColorCount;
        try{
            seenCount = Number(localStorage.getItem(paletteSeenKey)) || freeColorCount;
        } catch{}

        if (unlockedCount > seenCount){
            this.hintText.setText('new color unlocked!!').setColor('#ffe14d');
            for (let swatchIndex = seenCount; swatchIndex < unlockedCount; swatchIndex++){
                this.tweens.add({
                    targets: this.colorSwatch[swatchIndex], alpha: 0.2, duration: 200,  yoyo: true, repeat: 5
                });
            }
            try{
                localStorage.setItem(paletteSeenKey, unlockedCount);
            } catch{}
        }


        const startGame = ()  => {
            const isBlank = this.pixelColor.every((pixelColor) => pixelColor === emptyPixel);
            if(isBlank){
                this.hintText.setText('draw something!').setColor('#ff4d8d');
                return;
            }
            savingSprite(this.pixelColor, storageKey);
            shipTexture(this, this.pixelColor, textureName);

            if(bossPres){
                this.scene.start('Play', {
                    run: {
                        ...this.run, bossNext: true
                    }
                });
            } else{
                this.scene.start('Play');
            }
        };

        makeBtn(w/2, 226, bossPres ? 'FIGHT' : 'PLAY', startGame).setFontSize('15px').setColor('#59ff8a')
        this.input.keyboard.on('keydown-ENTER', startGame);

        makeBtn(w-28, 226, 'share', () => {
            const isBlank = this.pixelColor.every((pixelColor)=> pixelColor === emptyPixel);
            if (isBlank){
                this.hintText.setText('draw something!').setColor('#ff4d8d');
                return;
            }
            shareCard(this.pixelColor, bossPres  ? 'my boss' : 'my ship');
        }, 'pointerup');

        const paintPointer = (pointer) => {
            if (!pointer.isDown){
                return;
            }
            const col = Math.floor((pointer.x - gridLeft) / cellSize);
            const row = Math.floor((pointer.y - gridTop)/ cellSize);

            if(col<0 || row < 0 || col >= gridNo || row>=gridNo){
                return;
            }
            this.paintCell(col,row);
        };

        this.input.on('pointerdown', paintPointer);
        this.input.on('pointermove', paintPointer);

        this.highlightActive();
    }

    redraw(pixelIndex){
        const pixelColor = this.pixelColor[pixelIndex];
        const col = pixelIndex % gridNo;
        const row = Math.floor(pixelIndex / gridNo);
        const checkerColor = (col + row) % 2 ? 0x1a1a3a  : 0x12122b;
        this.cellRects[pixelIndex].setFillStyle(pixelColor !== emptyPixel ? pixelColor : checkerColor);
    }

    setPixel(col, row){
        const pixelIndex = row * gridNo + col;
        this.pixelColor[pixelIndex] = this.activeColor;
        this.redraw(pixelIndex);
    }

    paintCell(col, row){
        this.setPixel(col, row);
        if (this.mirrorOn){
            this.setPixel(gridNo - 1 - col, row);
        }
    }

    highlightActive(){
        this.colorSwatch.forEach((swatch, swatchIndex)=> {
            if (palette[swatchIndex] === this.activeColor){
                swatch.setStrokeStyle(1, 0xffffff);
            } else {
                swatch.setStrokeStyle();
            }
        });
        this.eraseBtn.setColor(this.activeColor === emptyPixel ? '#ffe14d' : '#ffffff')
    }
}