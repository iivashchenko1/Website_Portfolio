
'use strict';

// Mobile navigation.
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-nav');

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  navigation.classList.remove('open');
}

menuToggle.addEventListener('click', () => {
  if (menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
  } else {
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close navigation');
    navigation.classList.add('open');
  }
});

navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuToggle.focus();
  }
});

// Interactive terminal. All commands are local, predefined actions.
// No arbitrary JavaScript, shell commands, or network requests are executed.
const tabs = Array.from(document.querySelectorAll('.terminal-tabs [role="tab"]'));
const panels = Array.from(document.querySelectorAll('.terminal-panel'));
const form = document.querySelector('#terminal-form');
const input = document.querySelector('#terminal-input');
const message = document.querySelector('#terminal-message');
const history = [];

let historyIndex = 0;

function showMessage(text) {
  message.textContent = text;
  message.hidden = false;
}

function clearMessage() {
  message.textContent = '';
  message.hidden = true;
}

function selectTab(command, focusTab = false) {
  const activeTab = tabs.find(tab => tab.dataset.command === command);

  if (!activeTab) return;

  tabs.forEach(tab => {
    const selected = tab === activeTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });

  panels.forEach(panel => {
    const selected = panel.id === activeTab.getAttribute('aria-controls');
    panel.hidden = !selected;
    panel.classList.remove('is-entering');

    if (selected) {
      // Restart the short transition even when reopening the current tab.
      void panel.offsetWidth;
      panel.classList.add('is-entering');
    }
  });

  clearMessage();

  if (focusTab) activeTab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab.dataset.command));

  tab.addEventListener('keydown', event => {
    let next;

    switch (event.key) {
      case 'ArrowRight':
        next = (index + 1) % tabs.length;
        break;

      case 'ArrowLeft':
        next = (index + tabs.length - 1) % tabs.length;
        break;

      case 'Home':
        next = 0;
        break;

      case 'End':
        next = tabs.length - 1;
        break;

      default:
        return;
    }

    event.preventDefault();
    selectTab(tabs[next].dataset.command, true);
  });
});

const aliases = new Map([
  ['about', 'about'],
  ['whoami', 'about'],

  ['experience', 'experience'],
  ['work', 'experience'],
  ['cat experience.json', 'experience'],

  ['projects', 'projects'],
  ['ls', 'projects'],
  ['ls -la', 'projects'],
  ['ls ./projects', 'projects'],
  ['ls -la ./projects', 'projects'],

  ['stack', 'stack'],
  ['skills', 'stack'],
  ['cat tech-stack.json', 'stack']
]);

form.addEventListener('submit', event => {
  event.preventDefault();

  const raw = input.value.trim();

  if (!raw) return;

  history.push(raw);
  historyIndex = history.length;
  input.value = '';

  const command = raw.toLowerCase().replace(/\s+/g, ' ');

  if (aliases.has(command)) {
    selectTab(aliases.get(command));
    showMessage('Opened: ' + aliases.get(command));

  } else if (command === 'help') {
    showMessage(
      'Available commands:\n' +
      'whoami / about   — About me\n' +
      'experience       — Work experience\n' +
      'ls / projects    — Project repositories\n' +
      'stack / skills   — Technical toolkit\n' +
      'clear            — Clear this message\n\n' +
      'Use ↑ / ↓ to recall previous commands.'
    );

  } else if (command === 'clear') {
    clearMessage();

  } else {
    showMessage(
      'Unknown command: ' + raw +
      '\nType help to view available commands.'
    );
  }

  input.focus();
});

input.addEventListener('keydown', event => {
  if (event.key === 'ArrowUp' && history.length) {
    event.preventDefault();

    historyIndex = Math.max(0, historyIndex - 1);
    input.value = history[historyIndex];

    input.setSelectionRange(
      input.value.length,
      input.value.length
    );

  } else if (event.key === 'ArrowDown' && history.length) {
    event.preventDefault();

    historyIndex = Math.min(history.length, historyIndex + 1);
    input.value = history[historyIndex] || '';
  }
});
