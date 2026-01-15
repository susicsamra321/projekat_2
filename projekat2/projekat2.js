const gameCanvas = document.getElementById('gameCanvas');
const ctx = gameCanvas.getContext('2d');
const bgCanvas = document.getElementById('bgCanvas');
const bgCtx = bgCanvas.getContext('2d');
const bgMusic=new Audio('music.m4a');
const gameOverSound=new Audio('lose.mp3');
const eatenSound=new Audio('winner.m4a');
const soundBtn=document.getElementById('sound-btn');
const superTimeSound=new Audio('beat.mp3');
const powerupBtn=document.getElementById('powerup-btn');
let powerupTimer=0;
let chanceTimer=0;
let isPowerReady=false;
const powerupSound=new Audio('bombaclat.mp3');
powerupSound.pause();
let hunterActive=false;
let hunter=null;

let isMuted=false;
bgMusic.loop=true;
bgMusic.volume=0.1;
gameOverSound.volume=0.2;
eatenSound.volume=0.1;
superTimeSound.pause();
let survivalSeconds=0;
let isSuperTime=false;
let superTimeDuration=5;
let timerInterval;

let gameActive = false;
let enemies = [];
let keys = {};
let gameSpeedMultiplier = 1;
let bgCircles = [];
let player; 
let particles=[];


function resetGameTimer() {
    clearInterval(timerInterval); 
    survivalSeconds = 0;          
    document.getElementById('timer').innerText = "00:00"; 
    startTimer();                 
}

class Particle{
    constructor(x,y,radius,color,velocity){
        this.x=x;
        this.y=y;
        this.radius=radius;
        this.color=color;
        this.velocity=velocity;
        this.alpha=1;
    }

    draw(){
        ctx.save();
        ctx.globalAlpha=this.alpha;
        ctx.beginPath();
        ctx.arc(this.x,this.y,this.radius,0,Math.PI*2);
        ctx.fillStyle=this.color;
        ctx.fill();
        ctx.restore();
    }

    update(){
        this.x+=this.velocity.x;
        this.y+=this.velocity.y;
        this.alpha-=0.02;
    }
}

class Circle {
    constructor(x, y, radius, color, isPlayer = false) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.isPlayer = isPlayer;
        this.speed=5;
        this.dx = (Math.random() - 0.5) * 4;
        this.dy = (Math.random() - 0.5) * 4;
    }

    draw(context) {
        context.beginPath();
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        let gradient = context.createRadialGradient(this.x - this.radius / 3, this.y - this.radius / 3, this.radius / 10, this.x, this.y, this.radius);
        gradient.addColorStop(0, 'white');
        gradient.addColorStop(1, this.color);
        context.fillStyle = gradient;
        context.fill();
        context.closePath();
    }

    update() {
        if (!this.isPlayer) {
            this.x += this.dx * gameSpeedMultiplier;
            this.y += this.dy * gameSpeedMultiplier;

            if (this.x + this.radius > gameCanvas.width || this.x - this.radius < 0) this.dx *= -1;
            if (this.y + this.radius > gameCanvas.height || this.y - this.radius < 0) this.dy *= -1;
        } else {
            if (keys['ArrowUp']) this.y -= this.speed;
            if (keys["ArrowDown"]) this.y += this.speed;
            if (keys['ArrowLeft']) this.x -= this.speed;
            if (keys['ArrowRight']) this.x += this.speed;
            
            this.speed=Math.max(2.5,6-(this.radius/60));
            if (this.x - this.radius < 0) this.x = this.radius;
            if (this.x + this.radius > gameCanvas.width) this.x = gameCanvas.width - this.radius;
            if (this.y - this.radius < 0) this.y = this.radius;
            if (this.y + this.radius > gameCanvas.height) this.y = gameCanvas.height - this.radius;
           
        }
       
    }
}





function resizeCanvas() {
    gameCanvas.width = window.innerWidth;
    gameCanvas.height = window.innerHeight;
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;


    if (!player) {
        player = new Circle(gameCanvas.width / 2, gameCanvas.height / 2, 20, 'hsl(50, 100%, 50%)', true);
    } else {
        player.x = Math.min(player.x, gameCanvas.width - player.radius);
        player.y = Math.min(player.y, gameCanvas.height - player.radius);
    }
}


window.addEventListener('keydown', e => keys[e.key] = true);
window.addEventListener('keyup', e => keys[e.key] = false);
window.addEventListener('resize', resizeCanvas);


window.onload = () => {
    resizeCanvas(); 

        for (let i = 0; i < 15; i++) {
        bgCircles.push(new Circle(Math.random() * gameCanvas.width, Math.random() * gameCanvas.height, 50 + Math.random() * 50, `hsl(${Math.random() * 360}, 50%, 50%)`));
    }


    const startBtn = document.getElementById('start-btn');
    if(startBtn) {
        startBtn.onclick = () => {
            gameActive = true;
            bgMusic.play();
            clearInterval(timerInterval);
            survivalSeconds = 0;
            document.getElementById('timer').innerText = "00:00";
            startTimer();
            document.getElementById('start-screen').style.display = 'none';
            document.getElementById('game-ui').style.display = 'block';
            resetPowerup();
        };
    }


    document.getElementById('replay-btn').onclick = () => {
    player.radius = 20;
    player.x = gameCanvas.width / 2;
    player.y = gameCanvas.height / 2;
    player.color = 'hsl(50, 100%, 50%)';
    enemies = [];
    gameSpeedMultiplier = 1;
    resetPowerup();
    

    bgMusic.play();

    document.getElementById('score').innerText = "20";
    document.getElementById('game-over').style.display = 'none';
    document.getElementById('game-ui').style.display = 'block';

    gameActive = true;
    resetGameTimer(); 
};

   

  
    animate();
    
    setTimeout(() => {
        document.getElementById('loader').style.display = 'none';
        document.getElementById('start-screen').style.display = 'block';
    }, 2000);
};

function getDistance(c1, c2) {
    let dx = c1.x - c2.x;
    let dy = c1.y - c2.y;
    return Math.sqrt(dx * dx + dy * dy); 
}

function animate() {
    ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

    bgCircles.forEach(c => {
        c.update();
        c.draw(bgCtx);
    });

    particles.forEach((particle,index)=>{
        if(particle.alpha<=0){
            particles.splice(index,1);

        }
        else{
            if(gameActive)
                { particle.update();}
            particle.draw();
        }
    });

    if (gameActive) {
        if(player.radius>30){ player.radius-=0.02;}
        player.update(); }
        if (isSuperTime) {
               ctx.shadowBlur = 20;
               ctx.shadowColor = "white";
        } else {
            ctx.shadowBlur = 0; }
        
        player.draw(ctx);

        enemies.forEach((enemy, index) => {
            if(gameActive && !hunterActive){
        


            enemy.update();
            

            let dist = Math.sqrt(Math.pow(player.x - enemy.x, 2) + Math.pow(player.y - enemy.y, 2));
            if (dist < player.radius + enemy.radius) {
                if (player.radius > enemy.radius || isSuperTime) {
                    if(isMuted==false) {
                        eatenSound.currentTime=0;
                        eatenSound.play();
                    }
                    for(let i=0;i<15;i++){
                        particles.push(new Particle(enemy.x,enemy.y,Math.random()*3,enemy.color,{
                            x: (Math.random() - 0.5) * (Math.random() * 6),
                                y: (Math.random() - 0.5) * (Math.random() * 6)
                        }));
                    }
                    player.color=enemy.color;
                    player.radius += 2;
                    enemies.splice(index, 1);
                    document.getElementById('score').innerText = Math.round(player.radius);
                } else {
                    showGameOver();
                }
            }
        }
        enemy.draw(ctx);}
    );

    if (hunterActive && hunter) {
            let dx = player.x - hunter.x;
            let dy = player.y - hunter.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            let hunterSpeed = player.speed-1; 
            
            if (distance > 0) {
                hunter.x += (dx / distance) * hunterSpeed;
                hunter.y += (dy / distance) * hunterSpeed;
            }

           ctx.save();
            ctx.shadowBlur = 15;
            ctx.shadowColor = "red";
            hunter.radius=25+Math.sin(Date.now()/100)*5;
            hunter.draw(ctx);
            ctx.restore();

            
            let distToHunter = Math.sqrt(Math.pow(player.x - hunter.x, 2) + Math.pow(player.y - hunter.y, 2));
            if (distToHunter < player.radius + hunter.radius) {
                showGameOver(); 
            }
        }
       
    


   
    requestAnimationFrame(animate);
}

setInterval(() => {
    if (gameActive && !hunterActive) {
        let r = Math.random() * (player.radius * 2);
        enemies.push(new Circle(Math.random() * gameCanvas.width,Math.random()*gameCanvas.height/5, r, `hsl(${Math.random() * 360}, 70%, 60%)`));
        gameSpeedMultiplier += 0.05;
    }
}, 3000);

function showGameOver(){
    gameActive=false;
    hunterActive=false;
    hunter=null;
    bgMusic.pause();
    bgMusic.currentTime=0;
    if(!isMuted){gameOverSound.play();}
    document.getElementById('game-over').style.display='block';
    document.getElementById('final-score').innerText=Math.round(player.radius);
    document.getElementById('game-ui').style.display='none';
}

soundBtn.onclick=()=>{
    isMuted=!isMuted;
    if(!isMuted){
        bgMusic.play();
        
        
    }
    else{
        bgMusic.pause();
        gameOverSound.pause();
        eatenSound.pause();
        powerupSound.pause();
    }
    soundBtn.innerText = isMuted ? "🔈" : "🔊";
}

const replayBtn= document.getElementById('replay-btn');
replayBtn.onclick = () => {
    player.radius=20;
    player.x=gameCanvas.width/2;
    player.y=gameCanvas.height/2;
    player.color='hsl(50, 100%, 50%)';
    enemies=[];
    gameSpeedMultiplier=1;
    player.speed=5;
    particles=[];
    bgMusic.muted();
    hunterActive=false;
    hunter=null;
    isSuperTime=false;
    if (!isMuted) {
        bgMusic.currentTime = 0;
        bgMusic.play();
    }
   

    document.getElementById('score').innerText="20";
    document.getElementById('game-over').style.display='none';
    document.getElementById('game-ui').style.display='block';

    gameActive=true;
    resetGameTimer();
    resetPowerup();
};


const pauseBtn = document.getElementById('pause-btn');
const restartBtn = document.getElementById('restart-btn');


pauseBtn.onclick = () => {
    gameActive = !gameActive; 
    pauseBtn.innerText = gameActive ? "⏸" : "▶";
    if(gameActive){
       
       if(!isMuted) bgMusic.play();
    } else {
        bgMusic.pause();
        superTimeSound.pause();
        gameOverSound.pause();
        eatenSound.pause();
       }

    
    
};


restartBtn.onclick = () => {
    player.radius = 20;
    player.x = gameCanvas.width / 2;
    player.y = gameCanvas.height / 2;
    player.color = 'hsl(50, 100%, 50%)';
    player.speed=5;
    bgMusic.pause();
    bgMusic.currentTime=0;
    if(!isMuted){bgMusic.play();}
    else {bgMusic.pause();}
    enemies = [];
    particles = [];
    hunterActive=false;
    hunter=null;
    isSuperTime=false;
    gameSpeedMultiplier = 1;
    gameActive = true;
    pauseBtn.innerText = "⏸"; 
    document.getElementById('score').innerText = "20";
    resetGameTimer();
    resetPowerup();
};



setInterval(() => {
    if (gameActive) {
        if (!isPowerReady) {
           
            powerupTimer++;
            powerupBtn.innerText = `Wait: ${30 - powerupTimer}s`;

            if (powerupTimer >= 30) {
                isPowerReady = true;
                chanceTimer = 3; 
                powerupBtn.disabled = false;
                powerupBtn.classList.add('shake-animation');
            }
        } else {
            
            chanceTimer--;
            powerupBtn.innerText = `💥 USE NOW: ${chanceTimer}s`;

            if (chanceTimer <= 0) {
              
                resetPowerup();
            }
        }
    }
}, 1000);


function resetPowerup() {
    powerupTimer = 0;
    chanceTimer = 0;
    isPowerReady = false;
    powerupBtn.disabled = true;
   
    powerupBtn.classList.remove('shake-animation');
    powerupBtn.innerText = "Wait: 30s";
}

function aktivirajPowerup(){
    if (hunterActive && hunter) {
        for (let j = 0; j < 30; j++) { 
            particles.push(new Particle(hunter.x, hunter.y, 4, "red", {
                x: (Math.random() - 0.5) * 10,
                y: (Math.random() - 0.5) * 10
            }));
        }

        player.radius+=2;
        document.getElementById('score').innerText=Math.round(player.radius);


        hunterActive = false;
        hunter = null;
        player.speed = 6; 
        resetPowerup(); 
        
        
        return; 
    }
        for (let i = 0; i < enemies.length; i++) {
        if (enemies[i].radius > player.radius) {
            for (let j = 0; j < 15; j++) {
                particles.push(new Particle(enemies[i].x, enemies[i].y, 3, "white", {
                    x: (Math.random() - 0.5) * 8,
                    y: (Math.random() - 0.5) * 8
                }));
            }
             player.radius+=2;
        document.getElementById('score').innerText=Math.round(player.radius);



            enemies.splice(i, 1);
            player.radius+=2;
            
            return;
        }
    }

}
 

powerupBtn.onclick=()=>{
    powerupBtn.blur();
    aktivirajPowerup();
}


window.addEventListener('keydown', (e) => {
    if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)){
        e.preventDefault();
    }

    keys[e.key] = true;

   if (e.code === 'Space') {
        if (!powerupBtn.disabled && gameActive) {
            if(!isMuted)powerupSound.play();
            aktivirajPowerup();
        }
    }
   
});

function startTimer() {
    timerInterval = setInterval(() => {
        if (gameActive) {
            survivalSeconds++;
           
            
            let mins = Math.floor(survivalSeconds / 60);
            let secs = survivalSeconds % 60;
            document.getElementById('timer').innerText = 
                `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

           
            if (survivalSeconds % 60 === 0 && survivalSeconds !== 0) {
                activateSuperTime();
            }
        }
    }, 1000);
}

function activateSuperTime() {
    isSuperTime = true;
    if(isSuperTime) superTimeSound.play();
    else{superTimeSound.pause();}
    if(isSuperTime){
        if(player.radius>15){
            player.radius-=5;
        }
    }

    const card=document.getElementById('super-time-card');
    if(card){
        card.style.display='block';
    

    setTimeout( () => {
        card.style.display='none';
    },1500);

}
      player.speed=9;

      setTimeout(()=>{
        isSuperTime=false;
        player.speed=5;
        endSuperTime();

      },8000);
}

function showHunterWarning() {
    const warningCard = document.getElementById('hunter-warning-card');
    if (warningCard) {
        warningCard.style.display = 'block';
        
        setTimeout(() => {
            warningCard.style.display = 'none';
        }, 3000);
    }
}

function endSuperTime() {
    superTimeActive = false;
    player.speed=5;
    superTimeSound.pause();
    superTimeSound.currentTime=0;
   enemies=[];
    showHunterWarning();
    
    setTimeout(()=>{
        startHunterMode();

    },1800);
}

function startHunterMode() {
    hunterActive = true;
    enemies=[];
    
    
    hunter = new Circle(0, 0, player.radius + 10, 'red'); 
    
}






