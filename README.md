# <img src="/assets/gameLogo.png" alt="logo" width="180" align="center"/> VOIDLET

>_a smallbrowser space shooter where you get to drawn your own ship :D and the boss that fights you! yes you design your own boss._
<br/>

<br>

##  what ts is

you start by choosing your name or use a randomly generetaed one, draw your spaceship with the in-game pixel editor and that exact ship is what shoots enemy, asteroids are falling, saucers are shooting back and snipers lock on your current location, and there are levels to this. At the end of wave 4 you get to draw the boss yourself and then fight it and somehow it follows your finger, shoots on its owna dn you just have to try to not die to it ;D

you get three lives, or get life as a powerup but thats rare.

## how ts was made

i used [Phaser 4](https://phaser.io/phaser4) (loaded from a CDN) and vanilla JS, so theres no build step, no package to be installed. it uses simple arcade physics for the collision and using `localStorage` for the saved and the HTML canvas for the share card. and a tad bit of CSS barely few lines

## how ts works

- drawing: you get a 16*16 grid with limited colors which unlock as you score more XP inside the game.

- controls: drag to move and the ship fires on its own

- waves: every wave requires a certain number of kills which is always more than the former one and things speed a tad bit.

- enemies:
1. asteroid: takes 1 hit of your shooter's bullet.

2. saucer: zigzags and shoots back (but slow).

3. heavy asteroid: this ones heavy so it takes 3 hits and has better chance of dropping a HEART.

4. sniper: this one fixes its crosshair on ur location and shoots there in few seconds and if youre still there youre done for good

5. boss: it comes in at twice the size, it can dodge your bullets, aim at you and it requires more hits than anyone so far

- powerups: (both are rare)
1. triple shot: gives you an ability to shoot 3 bullets rather than one in single shot

2. heart: literally gives you a heart