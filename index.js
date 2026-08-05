// ============================================================
//  ANIMATED LANDSCAPE BACKGROUND
// ============================================================
const canvas = document.getElementById('weatherCanvas');
const ctx    = canvas.getContext('2d');
let W, H;

function resizeCanvas() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let weatherMode = 'sunny';
let animT = 0;

// Rain drops
let drops = [];
function initDrops() {
    drops = [];
    for (let i = 0; i < 220; i++) {
        drops.push({
            x:     Math.random() * 2000,
            y:     Math.random() * 1200,
            len:   14 + Math.random() * 18,
            speed: 9  + Math.random() * 7,
            alpha: 0.35 + Math.random() * 0.45
        });
    }
}
initDrops();

// Birds
let birds = [];
function initBirds() {
    birds = [];
    for (let i = 0; i < 6; i++) {
        birds.push({
            x:     Math.random() * 1200 + 100,
            y:     80 + Math.random() * 130,
            dx:    0.5 + Math.random() * 0.8,
            phase: Math.random() * Math.PI * 2
        });
    }
}
initBirds();

// Sky palettes per weather
const skies = {
    sunny:  ['#1a6dbf','#3a9fe8','#7ecef5','#b8e8ff','#fde68a'],
    cloudy: ['#4a5568','#6b7c93','#8fa3b8','#b0bec5','#cfd8dc'],
    rainy:  ['#1c2a38','#2e4057','#3d5a73','#4e6e85','#607d8b']
};

function drawSky(pal) {
    const grd = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    grd.addColorStop(0,    pal[0]);
    grd.addColorStop(0.3,  pal[1]);
    grd.addColorStop(0.55, pal[2]);
    grd.addColorStop(0.78, pal[3]);
    grd.addColorStop(1,    pal[4]);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H * 0.62);
}

function drawSun(tt) {
    const cx = W * 0.75, cy = H * 0.14 + Math.sin(tt * 0.001) * 6;
    for (let r = 110; r >= 30; r -= 20) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,220,60,${0.04 + (110 - r) * 0.003})`;
        ctx.fill();
    }
    ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF176'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD600'; ctx.fill();
    for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + tt * 0.0004;
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(56, -3);
        ctx.lineTo(76 + Math.sin(tt * 0.002 + i) * 4, -2);
        ctx.lineTo(76 + Math.sin(tt * 0.002 + i) * 4,  2);
        ctx.lineTo(56, 3);
        ctx.fillStyle = 'rgba(255,230,80,0.7)'; ctx.fill();
        ctx.restore();
    }
}

function drawMoon() {
    const cx = W * 0.78, cy = H * 0.14;
    ctx.beginPath(); ctx.arc(cx, cy, 36, 0, Math.PI * 2);
    ctx.fillStyle = '#e8eaf6'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 14, cy - 8, 32, 0, Math.PI * 2);
    ctx.fillStyle = '#3d5a73'; ctx.fill();
    // stars
    for (let i = 0; i < 22; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * W, Math.random() * H * 0.45, 1.2 + Math.random() * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.4 + Math.random() * 0.5})`; ctx.fill();
    }
}

function cloud(x, y, scale, alpha, dark) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y); ctx.scale(scale, scale);
    const puffs = [
        {x:0,y:0,r:38},{x:44,y:-18,r:52},{x:98,y:-6,r:42},
        {x:140,y:8,r:34},{x:60,y:10,r:44},{x:-10,y:12,r:28}
    ];
    const grd = ctx.createLinearGradient(0, -60, 0, 50);
    if (dark) { grd.addColorStop(0,'#5a6a7a'); grd.addColorStop(1,'#374555'); }
    else       { grd.addColorStop(0,'#ffffff'); grd.addColorStop(1,'#d0d8e0'); }
    ctx.fillStyle = grd;
    puffs.forEach(p => { ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill(); });
    ctx.restore();
}

function drawClouds(tt, type) {
    const offset = (tt * 0.018) % W;
    const dark   = type === 'rainy';
    const alphas = type === 'sunny' ? [0.55,0.48,0.42,0.50] : [0.92,0.88,0.90,0.85];
    const scales = type === 'sunny' ? [0.72,0.85,0.60,0.78] : [1.0,1.2,0.95,1.1];
    [0.08, 0.42, 0.68, 1.02].forEach((pos, i) => {
        cloud(-offset + W * pos, H * 0.10 + i * 18, scales[i], alphas[i], dark);
    });
    if (type !== 'sunny') {
        cloud(-offset + W * 0.28, H * 0.05, 1.3, dark ? 0.92 : 0.85, dark);
        cloud(-offset + W * 0.75, H * 0.08, 1.1, dark ? 0.90 : 0.82, dark);
    }
}

function drawMountains() {
    const ranges = [
        { peaks:[[0,0.56],[0.10,0.35],[0.21,0.40],[0.32,0.31],[0.41,0.38],[0.52,0.32],[0.63,0.37],[0.72,0.31],[0.81,0.36],[0.91,0.33],[1,0.40]], fill:'#2d4a6b', alpha:0.85 },
        { peaks:[[0,0.61],[0.07,0.43],[0.18,0.48],[0.28,0.39],[0.38,0.46],[0.48,0.40],[0.58,0.44],[0.68,0.38],[0.78,0.43],[0.89,0.41],[1,0.46]], fill:'#3d6080', alpha:0.70 },
    ];
    ranges.forEach(range => {
        ctx.save(); ctx.globalAlpha = range.alpha;
        ctx.beginPath(); ctx.moveTo(0, H);
        range.peaks.forEach(([px, py]) => ctx.lineTo(px * W, py * H));
        ctx.lineTo(W, H); ctx.closePath();
        ctx.fillStyle = range.fill; ctx.fill();
        ctx.restore();
    });
}

function drawSnowcaps() {
    const caps = [[0.10,0.35,30],[0.32,0.31,36],[0.52,0.32,28],[0.72,0.31,34],[0.91,0.33,26]];
    caps.forEach(([px, py, sz]) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(px*W, py*H);
        ctx.lineTo(px*W - sz, py*H + sz*0.9);
        ctx.lineTo(px*W + sz, py*H + sz*0.9);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.fill();
        ctx.restore();
    });
}

function drawGround(m) {
    const gh = H * 0.63;
    const grd = ctx.createLinearGradient(0, gh, 0, H);
    if (m === 'sunny') {
        grd.addColorStop(0,'#4caf6e'); grd.addColorStop(0.35,'#388e4a'); grd.addColorStop(1,'#2e7040');
    } else if (m === 'cloudy') {
        grd.addColorStop(0,'#5a7060'); grd.addColorStop(0.35,'#4a5e50'); grd.addColorStop(1,'#3a4e40');
    } else {
        grd.addColorStop(0,'#3a5040'); grd.addColorStop(0.35,'#2e4035'); grd.addColorStop(1,'#223028');
    }
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.moveTo(0, gh);
    for (let x = 0; x <= W; x += 60) {
        ctx.lineTo(x, gh + Math.sin(x * 0.012 + animT * 0.0005) * 6);
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fill();
}

function drawTrees(m) {
    const treeCol  = m === 'sunny' ? '#2d6e35' : m === 'cloudy' ? '#3a5040' : '#1e3828';
    const trunkCol = '#5d3a1a';
    const positions = [0.04,0.12,0.21,0.38,0.47,0.60,0.68,0.78,0.87,0.95];
    const scales    = [0.85,1.0,0.9,0.95,1.1,0.85,1.0,0.9,1.05,0.88];
    positions.forEach((pos, idx) => {
        const bx = pos * W, by = H * 0.635, sc = scales[idx];
        ctx.save(); ctx.translate(bx, by); ctx.scale(sc, sc);
        ctx.fillStyle = trunkCol; ctx.fillRect(-5, 0, 10, 36);
        [0, 22, 40].forEach((dy, i) => {
            const tw = 48 - i*10, th = 38 - i*6;
            ctx.beginPath();
            ctx.moveTo(0, -dy-th); ctx.lineTo(-tw, -dy+4); ctx.lineTo(tw, -dy+4);
            ctx.closePath();
            ctx.fillStyle = i===0 ? treeCol : (i===1?'#357a3e':'#3e9048');
            ctx.fill();
        });
        ctx.restore();
    });
}

function drawRiver(tt) {
    const ry = H * 0.80;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, ry + 8);
    ctx.bezierCurveTo(W*0.25, ry-14, W*0.5, ry+18, W*0.75, ry-8);
    ctx.bezierCurveTo(W*0.88, ry-16, W*0.95, ry+10, W, ry+4);
    ctx.lineTo(W, ry+34); ctx.lineTo(0, ry+34); ctx.closePath();
    ctx.fillStyle = weatherMode==='sunny'?'#4fa8c8':weatherMode==='cloudy'?'#607080':'#3a5565';
    ctx.fill();
    for (let i = 0; i < 8; i++) {
        const wx = (i*170 + tt*0.4) % W;
        ctx.beginPath();
        ctx.moveTo(wx, ry+10+Math.sin(tt*0.003+i)*4);
        ctx.bezierCurveTo(wx+18, ry+6, wx+32, ry+16, wx+50, ry+12);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();
}

function drawRain(dps) {
    dps.forEach(d => {
        ctx.beginPath();
        ctx.moveTo(d.x * (W/2000), d.y * (H/1200));
        ctx.lineTo((d.x + d.len*0.22) * (W/2000), (d.y + d.len) * (H/1200));
        ctx.strokeStyle = `rgba(174,214,241,${d.alpha})`;
        ctx.lineWidth = 1.4; ctx.stroke();
        d.y += d.speed;
        d.x += d.speed * 0.1;
        if (d.y > 1230) { d.y = -30; d.x = Math.random() * 2000; }
    });
}

function drawPuddles() {
    [[0.15,0.97,90,14],[0.45,0.975,130,18],[0.72,0.972,80,12]].forEach(([px,py,rw,rh]) => {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(px*W, py*H, rw, rh, 0, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(120,180,220,0.28)'; ctx.fill();
        ctx.strokeStyle = 'rgba(150,200,240,0.35)'; ctx.lineWidth=1; ctx.stroke();
        ctx.restore();
    });
}

function drawLightning(tt) {
    if (Math.floor(tt / 90) % 11 !== 0) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(220,230,255,0.85)'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    const lx = W * 0.38;
    ctx.moveTo(lx, H*0.15); ctx.lineTo(lx-18, H*0.32);
    ctx.lineTo(lx+12, H*0.36); ctx.lineTo(lx-8, H*0.56);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 8; ctx.stroke();
    ctx.restore();
}

function drawFog() {
    const grd = ctx.createLinearGradient(0, H*0.55, 0, H*0.72);
    grd.addColorStop(0, 'rgba(180,200,210,0.0)');
    grd.addColorStop(0.5,'rgba(180,200,210,0.18)');
    grd.addColorStop(1,'rgba(180,200,210,0.0)');
    ctx.fillStyle = grd; ctx.fillRect(0, H*0.55, W, H*0.17);
}

function drawBirds(tt) {
    if (weatherMode !== 'sunny') return;
    birds.forEach(b => {
        b.x += b.dx;
        if (b.x > W + 60) b.x = -60;
        const flap = Math.sin(tt * 0.05 + b.phase) * 10;
        ctx.strokeStyle = 'rgba(30,30,50,0.7)'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(b.x-14, b.y+flap);
        ctx.quadraticCurveTo(b.x-6, b.y, b.x, b.y+3);
        ctx.quadraticCurveTo(b.x+6, b.y, b.x+14, b.y+flap);
        ctx.stroke();
    });
}

function renderBackground(tt) {
    ctx.clearRect(0, 0, W, H);
    drawSky(skies[weatherMode]);
    if (weatherMode === 'sunny')  drawSun(tt);
    if (weatherMode === 'rainy')  drawMoon();
    drawClouds(tt, weatherMode);
    if (weatherMode === 'rainy')  drawLightning(tt);
    drawMountains();
    if (weatherMode === 'sunny')  drawSnowcaps();
    drawGround(weatherMode);
    drawTrees(weatherMode);
    drawRiver(tt);
    if (weatherMode === 'cloudy' || weatherMode === 'rainy') drawFog();
    if (weatherMode === 'rainy')  { drawRain(drops); drawPuddles(); }
    drawBirds(tt);
    if (weatherMode === 'rainy') {
        ctx.fillStyle = 'rgba(20,35,55,0.22)';
        ctx.fillRect(0, 0, W, H);
    }
}

// Maps OpenWeatherMap condition → scene name
function getSceneFromCondition(condition) {
    const c = condition.toLowerCase();
    if (c.includes('rain') || c.includes('drizzle') || c.includes('thunder') || c.includes('storm')) return 'rainy';
    if (c.includes('cloud') || c.includes('overcast') || c.includes('mist') || c.includes('fog') || c.includes('haze')) return 'cloudy';
    return 'sunny';
}

(function animLoop(ts) {
    animT = ts;
    renderBackground(ts);
    requestAnimationFrame(animLoop);
})();


// ============================================================
//  YOUR ORIGINAL WEATHER APP CODE (unchanged)
// ============================================================
const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weather-Container");

const grantAccessContainer = document.querySelector(".grant-location-container");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loading-container");
const userInfoContainer = document.querySelector(".user-info-container");

let currentTab = userTab;
const API_KEY = "2854b559f6e06a453bb1cf4ab90e297e";
currentTab.classList.add("current-tab");
getFromSessionStorage();

function switchTab(clickedTab){
    if(clickedTab != currentTab){
        currentTab.classList.remove("current-tab");
        currentTab = clickedTab;
        currentTab.classList.add("current-tab");

        if(!searchForm.classList.contains("active")) {
            userInfoContainer.classList.remove("active");
            grantAccessContainer.classList.remove("active");
            searchForm.classList.add("active");
        }
        else{
            searchForm.classList.remove("active");
            userInfoContainer.classList.remove("active");
            getFromSessionStorage();
        }
    }
}

userTab.addEventListener("click", () => { switchTab(userTab); });
searchTab.addEventListener("click", () => { switchTab(searchTab); });

function getFromSessionStorage(){
    const localCoordinates = sessionStorage.getItem("user-coordinates");
    if(!localCoordinates){
        grantAccessContainer.classList.add("active");
    } else {
        const coordinates = JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }
}

async function fetchUserWeatherInfo(coordinates){
    const { lat, lon } = coordinates;
    grantAccessContainer.classList.remove("active");
    loadingScreen.classList.add("active");
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );
        const data = await response.json();
        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
    } catch(err) {
        loadingScreen.classList.remove("active");
    }
}

function renderWeatherInfo(weatherInfo){
    const cityName   = document.querySelector("[data-cityName]");
    const countryIcon= document.querySelector("[data-countryIcon]");
    const desc       = document.querySelector("[data-weatherDesc]");
    const weatherIcon= document.querySelector("[data-weatherIcon]");
    const temp       = document.querySelector("[data-temp]");
    const windspeed  = document.querySelector("[data-windspeed]");
    const humidity   = document.querySelector("[data-humidity]");
    const cloudiness = document.querySelector("[data-cloudiness]");

    cityName.innerText    = weatherInfo?.name;
    countryIcon.src       = `https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
    desc.innerText        = weatherInfo?.weather?.[0]?.description;
    weatherIcon.src       = `https://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
    temp.innerText        = `${weatherInfo?.main?.temp} °C`;
    windspeed.innerText   = `${weatherInfo?.wind?.speed} m/s`;
    humidity.innerText    = `${weatherInfo?.main?.humidity}%`;
    cloudiness.innerText  = `${weatherInfo?.clouds?.all}%`;

    // ── UPDATE BACKGROUND TO MATCH REAL WEATHER ──
    const condition = weatherInfo?.weather?.[0]?.main || 'Clear';
    weatherMode = getSceneFromCondition(condition);
    if (weatherMode === 'rainy') initDrops();
}

function getLocation(){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(showPosition);
    } else {
        console.log("No Geolocation Support");
    }
}

function showPosition(position){
    const userCoordinates = {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
    };
    sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates);
}

const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click", getLocation);

let searchInput = document.querySelector("[data-searchInput]");
searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    let cityName = searchInput.value;
    if(cityName === "") return;
    else fetchSearchWeatherInfo(cityName);
});

async function fetchSearchWeatherInfo(city){
    loadingScreen.classList.add("active");
    userInfoContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );
        const data = await response.json();
        loadingScreen.classList.remove("active");

        if (response.status === 404 || data?.cod === "404") {
            const prev = document.querySelector('[data-notfound]');
            if (prev) prev.remove();
            const nf = document.createElement('div');
            nf.setAttribute('data-notfound', '');
            nf.className = 'not-found';
            nf.innerHTML = `
                <img src="./assets/not-found.png" alt="Not found" width="120" height="120">
                <p>City not found</p>
            `;
            userContainer.appendChild(nf);
            return;
        }

        const prev = document.querySelector('[data-notfound]');
        if (prev) prev.remove();

        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
    } catch(err) {
        // handle error
    }
}