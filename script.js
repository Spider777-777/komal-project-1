const upload = document.getElementById('upload');
const stack = document.getElementById('stack');
const scene = document.getElementById('scene');
const depthRange = document.getElementById('depth');
const shineRange = document.getElementById('shine');

let imgSrc = '';
let rotX = 0, rotY = 0;
let layers = 12; // number of fake depth slices

function buildLayers(){
  stack.innerHTML = '';
  if(!imgSrc) return;
  for(let i=0;i<layers;i++){
    const div = document.createElement('div');
    div.className = 'layer';
    const img = document.createElement('img');
    img.src = imgSrc;
    div.appendChild(img);
    stack.appendChild(div);
  }
  const gloss = document.createElement('div');
  gloss.className = 'gloss';
  stack.appendChild(gloss);
  applyDepth();
}

function applyDepth(){
  const depth = parseInt(depthRange.value,10);
  document.documentElement.style.setProperty('--depth', depth+'px');
  [...stack.querySelectorAll('.layer')].forEach((el, i)=>{
    const z = i * (depth / layers);
    const scale = 1 + (i/layers)*0.03; // slight parallax scale
    const blur = (layers-i-1) * 0.4;   // back layers blur
    el.style.transform = `translateZ(${z}px) scale(${scale})`;
    el.style.filter = `blur(${blur}px)`;
  });
}

function applyShine(e){
  const rect = scene.getBoundingClientRect();
  const x = (e.clientX - rect.left)/rect.width;
  const y = (e.clientY - rect.top)/rect.height;
  const gloss = stack.querySelector('.gloss');
  if(!gloss) return;
  const s = parseInt(shineRange.value,10);
  const px = x*100, py = y*100;
  gloss.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(255,255,255,${s/100}), rgba(255,255,255,0) 40%)`;
}

// Upload handler
upload.addEventListener('change', ()=>{
  const file = upload.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = e => { imgSrc = e.target.result; buildLayers(); };
  reader.readAsDataURL(file);
});
// Mouse rotate (trackball-like)
scene.addEventListener('mousemove', (e)=>{
  const rect = scene.getBoundingClientRect();
  const cx = rect.width/2, cy = rect.height/2;
  const dx = (e.clientX - rect.left - cx)/cx;
  const dy = (e.clientY - rect.top - cy)/cy;
  rotY = dx * 18; // degrees
  rotX = -dy * 18;
  stack.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  applyShine(e);
});

scene.addEventListener('mouseleave', ()=>{
  rotX = rotY = 0;
  stack.style.transform = `rotateX(0deg) rotateY(0deg)`;
});

// Controls
depthRange.addEventListener('input', applyDepth);
shineRange.addEventListener('input', ()=>{});

function resetView(){
  rotX = rotY = 0;
  depthRange.value = 20;
  shineRange.value = 40;
  stack.style.transform = `rotateX(0deg) rotateY(0deg)`;
  applyDepth();
}
