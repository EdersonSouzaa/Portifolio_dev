// Marca no menu a seção que está na tela
const links = [...menu.querySelectorAll('a')];
const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        const link = links.find((a) => a.hash === `#${entry.target.id}`);
        if (!link) return;
        if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
    });
}, { rootMargin: '-45% 0px -54% 0px' });
links.forEach((a) => spy.observe(document.querySelector(a.hash)));

// Demonstração: rascunho x interface pronta
const mock = document.querySelector('.mock');
const mix = document.getElementById('mix');
const setMix = () => {
    mock.style.setProperty('--mix', `${mix.value}%`);
    mix.setAttribute('aria-valuetext', `${mix.value}% da interface pronta`);
};
mix.addEventListener('input', setMix);
setMix();

// Serviços: cada texto mostra a sua cena no palco
const abrir = [...document.querySelectorAll('.abrir')];
abrir.forEach((botao) => botao.addEventListener('click', () => {
    abrir.forEach((b) => b.setAttribute('aria-pressed', b === botao));
}));

const show = document.querySelector('.show');
const lead = document.querySelector('.hero .lead');
light(document.querySelector('.hero .luz'), (H) => H - show.offsetTop - show.offsetHeight * .3, (H) => H - lead.offsetTop - lead.offsetHeight, .1);
// atrás dos projetos e no rodapé a luz nasce abaixo da borda de baixo
light(document.querySelector('.fundo .luz'), (H, size) => size * -.1, () => 0, .12);
light(document.querySelector('.fim .luz'), (H, size) => size * -.14, () => 0, .15);
light(document.querySelector('.palco .luz'), (H, size) => size * -.1, () => 0, .15);
