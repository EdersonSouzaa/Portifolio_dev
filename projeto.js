// Páginas dos projetos: luz de fundo e telas ampliadas
const vitrine = document.querySelector('.vitrine');
const lead = document.querySelector('.hero .lead');
light(document.querySelector('.hero .luz'), (H) => H - vitrine.offsetTop - vitrine.offsetHeight * .3, (H) => H - lead.offsetTop - lead.offsetHeight, .1);
light(document.querySelector('.fim .luz'), (H, size) => size * -.14, () => 0, .15);

const zoom = document.querySelector('.zoom');
document.querySelectorAll('.quadro').forEach((quadro) => {
    quadro.addEventListener('click', () => {
        const de = quadro.querySelector('img');
        const para = zoom.querySelector('img');
        para.src = de.currentSrc || de.src;
        para.alt = de.alt;
        para.classList.toggle('em-pe', de.naturalHeight > de.naturalWidth);
        zoom.querySelector('p').textContent = quadro.nextElementSibling.textContent;
        zoom.showModal();
    });
});
// Esc já fecha sozinho; aqui, um clique em qualquer lugar também fecha
zoom.addEventListener('click', () => zoom.close());
