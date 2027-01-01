const cardWidth = 1080;
const cardHeight = 1350;

const cardCell = 40;

function loadCardImg(src){
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => 
            resolve(img)
        img.onerror = reject;
        img.src = src;
    });
}

function colorINCSS(color){
    return '#' + color.toString(16).padStart(6, '0');
}

async function makeCard(pixelColor, label){
    await document.fonts.load('30px "Press Start 2P"');
    const logo = await loadCardImg('assets/gameLogo.png');

    const canvas = document.createElement('canvas');
    canvas.width = cardWidth;
    canvas.height = cardHeight;
    const ctx = canvas.getContext('2d');

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0b0b1a';
    ctx.fillRect(0,0, cardWidth, cardHeight);

    for (let starIndex = 0; starIndex < 60; starIndex++){
        const starX = (starIndex * 400)  % cardWidth;
        const starY = (starIndex * 650) % cardHeight;

        ctx.fillStyle = starIndex % 5 === 0 ? '#ffffff' : '#3a4a8a';
        ctx.fillRect(starX - starX%4, starY - starY %4,4,4)
    }

    const logoScale = 8;
    const logoWidth = logo.width*logoScale

    ctx.drawImage(logo, (cardWidth-logoWidth) / 2, 90, logoWidth, logo.height * logoScale);
    const now = new Date();

    const cardDate = now.toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric'
    });

    const cardTime = now.toLocaleTimeString('en-GB', {
        hour: '2-digit', minute: '2-digit', hour12: true
    });

    ctx.textAlign = 'right';
    ctx.fillStyle = '#555a7a';
    ctx.font = '16px "Press Start 2P"';
    ctx.letterSpacing = '-2px';
    
    
    ctx.textAlign = 'left';
    ctx.fillText(cardDate, 60,60);

    ctx.textAlign = 'right';
    ctx.fillText(cardTime, cardWidth-60,60)

    const artSize = gridNo * cardCell;
    const artLeft = (cardWidth - artSize) / 2;
    const artTop = 420;

    ctx.fillStyle = '#12122b';
    ctx.fillRect(artLeft - 20, artTop-20, artSize+40, artSize+40);
    ctx.strokeStyle = '#4ee1ff';
    ctx.lineWidth = 6;
    ctx.strokeRect(artLeft - 20, artTop - 20, artSize + 40, artSize + 40);

    pixelColor.forEach((color, pixelIndex) => {
        if (color === emptyPixel){
            return;
        }

        const col = pixelIndex % gridNo;
        const row = Math.floor(pixelIndex / gridNo);
        ctx.fillStyle = colorINCSS(color);
        ctx.fillRect(artLeft + col * cardCell, artTop + row * cardCell, cardCell, cardCell);
    });

    ctx.textAlign = 'right';
    ctx.fillStyle = '#7f8cc9';
    ctx.font = '24px "Press Start 2P"';
    ctx.fillText(loadName() || 'player', cardWidth - 60, 1280);

    ctx.fillStyle = '#555a7a';
    ctx.font = '18px "Press Start 2P"';
    ctx.fillText('created in voidlet', cardWidth - 60, 1330);

    const bestScore = loadBEST();
    if (bestScore > 0){
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffd700';
        ctx.font = '24px "Press Start 2P"';
        ctx.fillText('best ' + bestScore, 60, 1295)

        const bestWAVE = loadBestWave();
        if (bestWAVE > 0){
            ctx.fillStyle = '#7f8cc9';
            ctx.font = '16px "Press Start 2P"';
            ctx.fillText('wave ' + bestWAVE, 60, 1330);
        }
    }

    return canvas;
}

async function shareCard(pixelColor, label){
    const canvas = await makeCard(pixelColor, label);
    canvas.toBlob(async (blob) => {
        const file = new File([blob], 'voidlet-card.png', {
            type: 'image/png'
        });

        if (navigator.canShare && navigator.canShare({
            files: [file]
        })){
            try{
                await navigator.share({files: [file], text: 'created in voidlet!'});
                return;
            } catch(shareError){
                if(shareError.name === 'AbortError'){
                    return;
                }
            }
        }

        const link = document.createElement('a');
        link.href =URL.createObjectURL(blob);
        link.download = 'voidlet-card.png';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }, 'image/png');
}
