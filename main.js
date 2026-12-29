const parallax = document.getElementById("parallax")
const fix = document.querySelectorAll(".reveal")
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const particles = []
const motionPreference = window.matchMedia("(prefers-reduced-motion: no-preference)")
const mobileLayout = window.matchMedia("(max-width: 48rem)")
let mouseX = Infinity
let mouseY = Infinity
let particleFrame = null

function updateScrollMotion() {
    document.documentElement.style.setProperty(
        "--scroll",
        motionPreference.matches ? window.scrollY : 0
    )
}

window.addEventListener("scroll", updateScrollMotion)
motionPreference.addEventListener("change", updateScrollMotion)

const options = {
    root: null,
    threshold: 0.3,
    rootMargin: "0px"
}

const observer = new IntersectionObserver(function(entries) {
    console.log(entries);
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                entry.target.classList.add('show')
            } else {
                entry.target.classList.remove('show')
            }
            
        });
}, options)

fix.forEach(el => observer.observe(el))

const processing = document.querySelector('.processing');
const track = document.querySelector('.track');

function moveTrack() {
  if (!motionPreference.matches || mobileLayout.matches) {
    track.style.translate = "0 0"
    return
  }

  const box = processing.getBoundingClientRect();
  const scrollableHeight = box.height - window.innerHeight;
  const progress = Math.min(Math.max(-box.top / scrollableHeight, 0), 1);
  const scrollableWidth = track.scrollWidth - window.innerWidth;

  track.style.translate = `${-progress * scrollableWidth}px 0`;
}

window.addEventListener('scroll', moveTrack);
window.addEventListener('resize', moveTrack);
motionPreference.addEventListener('change', moveTrack);
mobileLayout.addEventListener('change', moveTrack);
moveTrack();

// window.addEventListener("scroll", () => {
//     const rect = processing.getBoundingClientRect()
//     const scrollableWidth = track.scrollWidth - window.innerWidth
//     const progress = Math.max(0, Math.min(1, -rect.top / scrollableWidth))

//     track.style.transform = `translateX(-${progress * scrollableWidth}px)`
//     console.log(rect.top);
    
// })
const scene = document.querySelector('.scene');
const block = document.querySelector('.block');

scene.addEventListener('pointermove', (e) => {
  if (!motionPreference.matches || mobileLayout.matches) return

  const box = scene.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;  // -0.5 to 0.5
  const y = (e.clientY - box.top) / box.height - 0.5;

  block.style.setProperty('--ry', `${x * 60}deg`);
  block.style.setProperty('--rx', `${-y * 40}deg`);
});

document.querySelectorAll('.flip').forEach((card) => {
  card.addEventListener('click', () => {
    const flipped = card.getAttribute('aria-pressed') === 'true';
    card.setAttribute('aria-pressed', !flipped);
  });
});


const loader = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const img = entry.target;
    img.src = img.dataset.src; // download starts now
    loader.unobserve(img);
  });
}, { rootMargin: '200px' });

document.querySelectorAll('img[data-src]').forEach((img) => loader.observe(img));

const img = new Image()
img.src = './assets/photomicrograph/liver.jpg'

const PARTICLE_DIAMETER = 6
img.addEventListener('load', () => {
  canvas.width = img.width
  canvas.height = img.height
  ctx.drawImage(img, 0, 0)
  const imageData = ctx.getImageData(0, 0, img.width, img.height).data
  const numRows = Math.round(img.height / PARTICLE_DIAMETER)
  const numColumns = Math.round(img.width / PARTICLE_DIAMETER)
  
  for (let row = 0; row < numRows; row++) {
    for (let column = 0; column < numColumns; column++) {
      const pixelIndex = (row * PARTICLE_DIAMETER * img.width + column * PARTICLE_DIAMETER) * 4

      const red = imageData[pixelIndex]
      const green = imageData[pixelIndex + 1]
      const blue = imageData[pixelIndex + 2]
      const alpha = imageData[pixelIndex + 3]

      particles.push({
        x: column * PARTICLE_DIAMETER + PARTICLE_DIAMETER / 2,
        y: row * PARTICLE_DIAMETER + PARTICLE_DIAMETER / 2,
        originX: column * PARTICLE_DIAMETER + PARTICLE_DIAMETER / 2,
        originY: row * PARTICLE_DIAMETER + PARTICLE_DIAMETER / 2, 
        color: `rgba(${red}, ${green}, ${blue}, ${alpha / 255})`
      })
    }
  }
  
  if (motionPreference.matches) drawParticles()
})

function drawParticles() {
  updateParticles()
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  particles.forEach((particle) => {
    ctx.beginPath()
    ctx.arc(particle.x, particle.y, PARTICLE_DIAMETER /  2, 0, 2 * Math.PI)
    ctx.fillStyle =particle.color
    ctx.fill()
  })

  if (motionPreference.matches && particleFrame === null) {
    particleFrame = requestAnimationFrame(() => {
      particleFrame = null
      drawParticles()
    })
  }
}

motionPreference.addEventListener("change", () => {
  if (motionPreference.matches && particles.length > 0) {
    drawParticles()
  } else if (particleFrame !== null) {
    cancelAnimationFrame(particleFrame)
    particleFrame = null
  }
})

function updatePointerPosition(e) {
  if (!motionPreference.matches) return
  const box = canvas.getBoundingClientRect()
  mouseX = (e.clientX - box.left) * canvas.width / box.width
  mouseY = (e.clientY - box.top) * canvas.height / box.height
}

canvas.addEventListener('pointerdown', (e) => {
  updatePointerPosition(e)
  if (e.pointerType !== 'mouse') {
    canvas.setPointerCapture(e.pointerId)
  }
})

canvas.addEventListener('pointermove', updatePointerPosition)

canvas.addEventListener('pointerleave', (e) => {
  if (e.pointerType === 'mouse') {
    mouseX = Infinity
    mouseY = Infinity
  }
})

canvas.addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'mouse') {
    mouseX = Infinity
    mouseY = Infinity
  }
})

canvas.addEventListener('pointercancel', () => {
  mouseX = Infinity
  mouseY = Infinity
})

const REPEL_RADIUS = 50
const REPEL_SPEED = 5
const RETURN_SPEED = 0.001
function updateParticles() {
  particles.forEach((particle) => {
    const distanceFromMouseX = mouseX - particle.x
    const distanceFromMouseY = mouseY - particle.y
    const distanceFromMouse = Math.sqrt(
      distanceFromMouseX ** 2 + distanceFromMouseY ** 2
    )

    if (distanceFromMouse < REPEL_RADIUS) {
      const angle = Math.atan2(distanceFromMouseY, distanceFromMouseX)
      const force = (REPEL_RADIUS - distanceFromMouse) / REPEL_RADIUS
      const moveX = Math.cos(angle ) * force * REPEL_SPEED
      const moveY = Math.sin(angle) * force * REPEL_SPEED

      particle.x -= moveX
      particle.y -= moveY
    } else if (particle.x !== particle.originX || particle.y !== particle.originY) {
        const distanceFromOriginX = particle.originX - particle.x
        const distanceFromOriginY = particle.originY - particle.y
        const distanceFromOrigin = Math.sqrt(
          distanceFromOriginX ** 2 + distanceFromOriginY ** 2
        )

        const angle = Math.atan2(distanceFromOriginY, distanceFromOriginX)
        const moveX = Math.cos(angle ) * distanceFromOrigin * RETURN_SPEED
        const moveY = Math.sin(angle) * distanceFromOrigin * RETURN_SPEED
        particle.x += moveX
        particle.y += moveY
    }
  })
}