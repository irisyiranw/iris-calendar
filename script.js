const monthLabel = document.getElementById('monthLabel');
const calendarGrid = document.getElementById('calendarGrid');
const selectedDateLabel = document.getElementById('selectedDateLabel');
const selectedDateText = document.getElementById('selectedDateText');
const eventForm = document.getElementById('eventForm');
const eventTitle = document.getElementById('eventTitle');
const eventNotes = document.getElementById('eventNotes');
const eventList = document.getElementById('eventList');

const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const todayBtn = document.getElementById('todayBtn');

const storageKey = 'simple-calendar-app-events';
let events = loadEvents();
let currentDate = new Date();
let selectedDate = new Date();

function loadEvents() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}

function saveEvents() {
  localStorage.setItem(storageKey, JSON.stringify(events));
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getEventsForDate(dateKey) {
  return events[dateKey] || [];
}

function renderCalendar() {
  monthLabel.textContent = currentDate.toLocaleDateString('en', {
    month: 'long',
    year: 'numeric',
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const firstWeekday = (firstDay.getDay() + 6) % 7;
  const totalDays = lastDay.getDate();
  const totalCells = Math.ceil((firstWeekday + totalDays) / 7) * 7;

  calendarGrid.innerHTML = '';

  for (let index = 0; index < totalCells; index += 1) {
    const dayNumber = index - firstWeekday + 1;
    const dayCell = document.createElement('button');
    dayCell.className = 'day-cell';

    if (dayNumber < 1 || dayNumber > totalDays) {
      dayCell.classList.add('muted');
      dayCell.disabled = true;
    } else {
      const cellDate = new Date(year, month, dayNumber);
      const dateKey = formatDateKey(cellDate);
      const isToday = formatDateKey(new Date()) === dateKey;
      const isSelected = formatDateKey(selectedDate) === dateKey;
      const hasEvents = getEventsForDate(dateKey).length > 0;

      dayCell.innerHTML = `<span class="day-badge">${dayNumber}</span>`;
      if (isToday) {
        dayCell.classList.add('today');
      }
      if (isSelected) {
        dayCell.classList.add('selected');
      }
      if (hasEvents) {
        const eventDot = document.createElement('div');
        eventDot.className = 'event-dot';
        dayCell.appendChild(eventDot);
      }

      dayCell.addEventListener('click', () => {
        selectedDate = cellDate;
        render();
      });
    }

    calendarGrid.appendChild(dayCell);
  }
}

function renderSidebar() {
  const dateKey = formatDateKey(selectedDate);
  const options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
  selectedDateLabel.textContent = selectedDate.toLocaleDateString('en', options);
  selectedDateText.textContent = 'Events for this day';

  eventList.innerHTML = '';
  const dayEvents = getEventsForDate(dateKey);

  if (dayEvents.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.textContent = 'No events yet.';
    eventList.appendChild(emptyItem);
    return;
  }

  dayEvents.forEach((eventItem) => {
    const item = document.createElement('li');
    const content = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = eventItem.title;
    content.appendChild(title);

    if (eventItem.notes) {
      const notes = document.createElement('div');
      notes.textContent = eventItem.notes;
      notes.style.color = '#64748b';
      notes.style.fontSize = '0.9rem';
      notes.style.marginTop = '4px';
      content.appendChild(notes);
    }

    const removeButton = document.createElement('button');
    removeButton.textContent = 'Remove';
    removeButton.addEventListener('click', () => {
      events[dateKey] = dayEvents.filter((entry) => entry.id !== eventItem.id);
      if (events[dateKey].length === 0) {
        delete events[dateKey];
      }
      saveEvents();
      render();
    });

    item.appendChild(content);
    item.appendChild(removeButton);
    eventList.appendChild(item);
  });
}

function render() {
  renderCalendar();
  renderSidebar();
}

prevBtn.addEventListener('click', () => {
  currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
  render();
});

nextBtn.addEventListener('click', () => {
  currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
  render();
});

todayBtn.addEventListener('click', () => {
  currentDate = new Date();
  selectedDate = new Date();
  render();
});

eventForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = eventTitle.value.trim();
  const notes = eventNotes.value.trim();
  const dateKey = formatDateKey(selectedDate);

  if (!title) {
    return;
  }

  if (!events[dateKey]) {
    events[dateKey] = [];
  }

  events[dateKey].push({
    id: `${Date.now()}`,
    title,
    notes,
  });

  saveEvents();
  eventForm.reset();
  render();
});

render();
