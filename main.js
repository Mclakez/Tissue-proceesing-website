const parallax = document.getElementById("parallax")
const fix = document.querySelectorAll(".reveal")
console.log(fix);

window.addEventListener("scroll", function() {
    const offset = window.scrollY
    // parallax.style.backgroundPositionY = offset * 0.7 + "px" 
    document.documentElement.style.setProperty(
    "--scroll",
    window.scrollY
  );
})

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
  const box = processing.getBoundingClientRect();
  const scrollableHeight = box.height - window.innerHeight;
  const progress = Math.min(Math.max(-box.top / scrollableHeight, 0), 1);
  const scrollableWidth = track.scrollWidth - window.innerWidth;

  track.style.translate = `${-progress * scrollableWidth}px 0`;
}

window.addEventListener('scroll', moveTrack);
window.addEventListener('resize', moveTrack);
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