const root = document.documentElement;
const stored = () => localStorage.getItem('theme') || 'system';

function apply(theme) {
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
}

// Runs in <head> so the theme is set before first paint.
apply(stored());

document.addEventListener('DOMContentLoaded', () => {
    const settings = document.getElementById('settings');
    const toggle = document.getElementById('toggle');
    const panel = document.getElementById('panel');
    const options = panel.querySelectorAll('[data-theme]');

    const sync = () => options.forEach(o =>
        o.setAttribute('aria-checked', o.dataset.theme === stored()));

    const setOpen = open => {
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', open);
        settings.classList.toggle('open', open);
    };

    toggle.addEventListener('click', () => setOpen(panel.hidden));

    options.forEach(o => o.addEventListener('click', () => {
        localStorage.setItem('theme', o.dataset.theme);
        apply(o.dataset.theme);
        sync();
    }));

    document.addEventListener('click', e => {
        if (!settings.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') setOpen(false);
    });

    sync();
});
