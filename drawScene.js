const gridNo = 16;
const cellSize = 8;
const emptyPixel = -1
const createdSprite = 'voidlet-sprite';
const palette = [0xffffff, 0x4ee1ff, 0xff4d8d, 0xffe14d, 0x59ff8a, 0xb06bff, 0xff8a3d, 0x7f8cc9];


function loadingSprite(){
    try{
        const savedPixs = JSON.parse(localStorage.getItem(createdSprite));
        if (Array.isArray(savedPixs) && savedPixs.length === gridNo * gridNo){
            return savedPixs;
        }
    }
    catch{}
    return null;
}

function savingSprite(pixelColor){
    try{
        localStorage.setItem(createdSprite, JSON.stringify(pixelColor));
    }
    catch{}
}

function shipTexture(scene, pixelColor){
    if (scene.textures.exists('ship')){
        scene.textures.remove('ship');
    }

    const shipGraphics = scene.make.graphics({add: false});
    pixelColor.forEach((pixelColor, pixelIndex) => {
        if (pixelColor  !== emptyPixel){
            shipGraphics.fillStyle(pixelColor);
            shipGraphics.fillRect(pixelIndex %  gridNo, Math.floor(pixelIndex / gridNo), 1,1);
        }
    });
    shipGraphics.generateTexture(pixelColor);
    shipGraphics.destroy();
}


class Draw extends Phaser.Scene{
    constructor(){
        super('Draw');
    }

    create(){
        this.pixelColor = loadingSprite() || new Array(gridNo * gridNo).fill(emptyPixel);
        this.activeColor = palette[1];
        this.mirrorOn = true;
        this.cellRects = [];

        const gridLeft = (w- gridNo * cellSize) / 2;
        const gridTop = 26;

        this.add.text(w/2, 12, 'DRAW YOUR SPACESHIT', {
            fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#'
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
        const paletteWidth = palette.length * swatchSize + (palette.length -1) * swatchGap;
        const paletteLeft = (w - paletteWidth)/2;
        const paletteTop = 165;

        this.colorSwatch = palette.map((swatchColor, swatchIndex) => {
            const swatch = this.add.rectangle(paletteLeft + swatchIndex * (swatchSize + swatchGap), paletteTop, swatchSize, swatchSize, swatchColor).setOrigin(0).setInteractive();
            swatch.on('pointerdown', () => {
                this.activeColor  = swatchColor;
            });
            return swatch;
        });

        const makeBtn = (centerX, centerY , label, onPress) => { 
            const btnLabel = this.add.text(centerX, centerY, label, {
                fontFamily: 'monospace', fontSize: '10px', color: '#ffffff', backgroundColor: '#23234a',
                padding: {
                    x: 4, y:3
                }
            }).setOrigin(0.5).setInteractive();
            btnLabel.on('pointerdown', onPress);
            return btnLabel;
        };

        this.eraseBtn = makeBtn(w/2, 190, 'erase', () => {
            this.activeColor = emptyPixel;
        })

    }

    redraw(pixelIndex){
        const pixelColor = this.pixelColor[pixelIndex];
        const col = pixelIndex % gridNo;
        const row = Math.floor(pixelIndex / gridNo);
        const checkerColor = (col + row) % 2 ? 0x1a1a3a  : 0x12122b;
        this.cellRects[pixelIndex].setFillStyle(pixelColor !== emptyPixel ? pixelColor : checkerColor);
    }
}