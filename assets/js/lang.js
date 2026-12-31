// Keep the visitor at the same album or section when they switch language.
document.querySelectorAll('.lang a').forEach((link) => link.addEventListener('click', () => { link.hash = location.hash; }));
