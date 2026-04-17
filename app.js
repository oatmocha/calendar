const STORAGE_KEY = 'calendar_events';

const state = {
  year: new Date().getFullYear(),
  month: new Date().getMonth(),
  events: JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'),
  openDate: null,
};

const today = new Date();
const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());

function dateKey(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function saveEvents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.events));
}

function renderCalendar() {
  const grid = document.getElementById('calendar-grid');
  const title = document.getElementById('month-title');

  const y = state.year;
  const m = state.month;

  title.textContent = `${y}年 ${m + 1}月`;
  grid.innerHTML = '';

  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const daysInPrev = new Date(y, m, 0).getDate();

  const cells = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ day: daysInPrev - i, month: m - 1, year: m === 0 ? y - 1 : y, other: true });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, month: m, year: y, other: false });
  }
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    cells.push({ day: d, month: m + 1, year: m === 11 ? y + 1 : y, other: true });
  }

  cells.forEach(({ day, month, year, other }) => {
    const cell = document.createElement('div');
    const dow = new Date(year, month, day).getDay();
    const key = dateKey(year, month, day);
    const events = state.events[key] || [];

    cell.className = [
      'day-cell',
      other ? 'other-month' : '',
      key === todayKey ? 'today' : '',
      dow === 0 ? 'sunday' : '',
      dow === 6 ? 'saturday' : '',
    ].filter(Boolean).join(' ');

    const numEl = document.createElement('div');
    numEl.className = 'day-number';
    numEl.textContent = day;
    cell.appendChild(numEl);

    events.slice(0, 3).forEach(ev => {
      const dot = document.createElement('div');
      dot.className = 'event-dot';
      dot.textContent = ev;
      cell.appendChild(dot);
    });

    if (events.length > 3) {
      const more = document.createElement('div');
      more.className = 'more-label';
      more.textContent = `+${events.length - 3}件`;
      cell.appendChild(more);
    }

    cell.addEventListener('click', () => openModal(key, year, month, day));
    grid.appendChild(cell);
  });
}

function openModal(key, year, month, day) {
  state.openDate = key;
  const modal = document.getElementById('modal');
  document.getElementById('modal-date').textContent =
    `${year}年${month + 1}月${day}日`;
  document.getElementById('event-input').value = '';
  renderEventList();
  modal.classList.remove('hidden');
  document.getElementById('event-input').focus();
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
  state.openDate = null;
  renderCalendar();
}

function renderEventList() {
  const list = document.getElementById('event-list');
  const events = state.events[state.openDate] || [];
  list.innerHTML = '';

  if (events.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-msg';
    empty.textContent = '予定はありません';
    list.appendChild(empty);
    return;
  }

  events.forEach((ev, i) => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.className = 'event-text';
    span.textContent = ev;

    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.textContent = '✕';
    del.title = '削除';
    del.addEventListener('click', () => {
      state.events[state.openDate].splice(i, 1);
      if (state.events[state.openDate].length === 0) delete state.events[state.openDate];
      saveEvents();
      renderEventList();
    });

    li.appendChild(span);
    li.appendChild(del);
    list.appendChild(li);
  });
}

function addEvent() {
  const input = document.getElementById('event-input');
  const text = input.value.trim();
  if (!text || !state.openDate) return;

  if (!state.events[state.openDate]) state.events[state.openDate] = [];
  state.events[state.openDate].push(text);
  saveEvents();
  input.value = '';
  renderEventList();
}

document.getElementById('prev-month').addEventListener('click', () => {
  if (state.month === 0) { state.month = 11; state.year--; }
  else state.month--;
  renderCalendar();
});

document.getElementById('next-month').addEventListener('click', () => {
  if (state.month === 11) { state.month = 0; state.year++; }
  else state.month++;
  renderCalendar();
});

document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal').addEventListener('click', e => {
  if (e.target === document.getElementById('modal')) closeModal();
});
document.getElementById('add-event-btn').addEventListener('click', addEvent);
document.getElementById('event-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') addEvent();
});

renderCalendar();
