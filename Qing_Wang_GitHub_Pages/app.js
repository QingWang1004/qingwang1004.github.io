(() => {
  'use strict';
  const dialog = document.getElementById('citation-dialog');
  const openButton = document.getElementById('cite-button');
  const status = document.getElementById('copy-status');
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const copyButton = document.getElementById('copy-citation');
  let copyTimer;

  function activateTab(tab) {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    status.textContent = '';
  }
  openButton.addEventListener('click', () => {
    status.textContent = '';
    dialog.showModal();
  });
  dialog.querySelector('.close-button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    clearTimeout(copyTimer);
    status.textContent = '';
    copyButton.textContent = 'Copy citation';
    openButton.focus();
  });
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') next = tabs[(index + 1) % tabs.length];
      if (event.key === 'Home') next = tabs[0];
      if (event.key === 'End') next = tabs.at(-1);
      if (next) { event.preventDefault(); activateTab(next); next.focus(); }
    });
  });
  copyButton.addEventListener('click', async () => {
    clearTimeout(copyTimer);
    const activeTab = tabs.find(tab => tab.getAttribute('aria-selected') === 'true');
    const panel = document.getElementById(activeTab.getAttribute('aria-controls'));
    const content = panel.textContent.trim();
    try {
      await navigator.clipboard.writeText(content);
      status.textContent = 'Citation copied.';
      copyButton.textContent = 'Copied';
      copyTimer = setTimeout(() => { copyButton.textContent = 'Copy citation'; }, 2000);
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(panel);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Text selected. Press Ctrl+C or ⌘C to copy.';
    }
  });

  const links = [...document.querySelectorAll('.nav-link')];
  const sections = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  let ticking = false;
  function updateNavigation() {
    const threshold = document.querySelector('.site-header').offsetHeight + 40;
    let current = sections[0];
    for (const section of sections) if (section.getBoundingClientRect().top <= threshold) current = section;
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections.at(-1);
    links.forEach(link => {
      const active = link.getAttribute('href') === '#' + current.id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(updateNavigation); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', updateNavigation, { passive: true });
  updateNavigation();
})();
