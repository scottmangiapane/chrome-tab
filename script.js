const root = document.documentElement;
const store = chrome.storage.sync;

// localStorage is read synchronously so the page paints with the right colors.
// When sync is on, settings are mirrored to chrome.storage.sync.
const settings = {
    theme: () => localStorage.getItem('theme') || 'system',
    color: () => localStorage.getItem('color') || '',
    sync: () => localStorage.getItem('sync') === 'on',
};

function apply() {
    const color = settings.color();
    root.dataset.theme = settings.theme();
    root.style.setProperty('--seed', color);
    root.style.setProperty('--tint', color ? 1 : 0);
}

apply();

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('settings');
    const toggle = document.getElementById('toggle');
    const panel = document.getElementById('panel');
    const modes = panel.querySelectorAll('[data-theme]');
    const swatches = panel.querySelectorAll('[data-color]');
    const syncButton = document.getElementById('sync');

    const render = () => {
        apply();
        modes.forEach(o => o.setAttribute('aria-checked', o.dataset.theme === settings.theme()));
        swatches.forEach(o => o.setAttribute('aria-checked', o.dataset.color === settings.color()));
        syncButton.setAttribute('aria-pressed', settings.sync());
    };

    const adopt = values => {
        for (const key of ['theme', 'color']) {
            if (values[key] !== undefined) localStorage.setItem(key, values[key]);
        }
        render();
    };

    const pull = () => store.get(['theme', 'color']).then(adopt);

    const save = (key, value) => {
        localStorage.setItem(key, value);
        if (settings.sync()) store.set({ [key]: value });
        render();
    };

    const setOpen = open => {
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', open);
        container.classList.toggle('open', open);
    };

    toggle.addEventListener('click', () => setOpen(panel.hidden));

    modes.forEach(o => o.addEventListener('click', () => save('theme', o.dataset.theme)));

    swatches.forEach(o => {
        o.style.setProperty('--c', o.dataset.color);
        o.addEventListener('click', () => save('color', o.dataset.color));
    });

    // Turning sync on adopts settings from other devices if any exist;
    // otherwise this device's settings become the synced ones.
    syncButton.addEventListener('click', async () => {
        const on = !settings.sync();
        localStorage.setItem('sync', on ? 'on' : 'off');
        if (on) {
            const synced = await store.get(['theme', 'color']);
            if (Object.keys(synced).length) adopt(synced);
            else await store.set({ theme: settings.theme(), color: settings.color() });
        }
        render();
    });

    if (settings.sync()) pull();
    chrome.storage.onChanged.addListener((_, area) => {
        if (area === 'sync' && settings.sync()) pull();
    });

    document.addEventListener('click', e => {
        if (!container.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') setOpen(false);
    });

    render();
});
