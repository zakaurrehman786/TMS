// timetable.js: Persistent timetable grid with backend sync, edit, delete, drag-drop

document.addEventListener('DOMContentLoaded', function() {
  const timetableBody = document.getElementById('timetable-body');
  const form = document.getElementById('event-form');
  const modal = document.getElementById('event-modal');
  const closeModal = document.getElementById('event-modal-close');
  const createBtn = document.querySelector('.sidebar-btn.create');
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const hours = Array.from({length:24}, (_,i)=>i);
  let editingEventId = null;

  // Fill 24-hour grid
  function pad(n) { return n < 10 ? '0'+n : n; }
  timetableBody.innerHTML = '';
  for (let hour = 0; hour < 24; hour++) {
    const tr = document.createElement('tr');
    const timeCell = document.createElement('td');
    timeCell.textContent = `${pad(hour)}:00 - ${pad((hour+1)%24)}:00`;
    tr.appendChild(timeCell);
    for (let d = 0; d < 7; d++) {
      const td = document.createElement('td');
      td.className = 'timetable-cell';
      tr.appendChild(td);
    }
    timetableBody.appendChild(tr);
  }

  // Modal logic
  createBtn.onclick = () => { editingEventId = null; form.reset(); modal.style.display = 'flex'; };
  closeModal.onclick = () => { modal.style.display = 'none'; };
  window.onclick = e => { if (e.target === modal) modal.style.display = 'none'; };

  // Load events from backend and render
  function loadEvents() {
    fetch('http://localhost:3000/api/timetable/list', {
      method: 'GET',
      credentials: 'include'
    })
      .then(res => res.json())
      .then(events => {
        // Clear all cells
        timetableBody.querySelectorAll('.timetable-cell').forEach(cell => cell.innerHTML = '');
        events.forEach(ev => {
          const dayIdx = days.indexOf(ev.day);
          const hourIdx = parseInt(ev.time_start.split(':')[0], 10);
          if (dayIdx >= 0 && hourIdx >= 0 && hourIdx < 24) {
            const row = timetableBody.rows[hourIdx];
            const cell = row.cells[dayIdx+1];
            const div = document.createElement('div');
            div.className = `timetable-event type-${ev.type}`;
            div.textContent = ev.subject;
            if (ev.description) div.title = ev.description;
            div.setAttribute('data-id', ev.id);
            div.setAttribute('draggable', 'true');
            // Double-click to show options
            div.ondblclick = function(e) {
              e.stopPropagation();
              // Remove any existing option menus
              document.querySelectorAll('.event-options-menu').forEach(m => m.remove());
              // Create options menu
              const menu = document.createElement('div');
              menu.className = 'event-options-menu';
              menu.style.position = 'absolute';
              menu.style.zIndex = 20;
              menu.style.background = '#222c37';
              menu.style.border = '1.5px solid #3b82f6';
              menu.style.borderRadius = '8px';
              menu.style.padding = '8px 12px';
              menu.style.boxShadow = '0 4px 16px rgba(60,120,240,0.10)';
              menu.style.display = 'flex';
              menu.style.gap = '8px';
              menu.style.alignItems = 'center';
              // Edit option
              const editBtn = document.createElement('button');
              editBtn.innerHTML = '<span style="color:#3b82f6;font-weight:bold;">✏️ Edit</span>';
              editBtn.style.background = 'none';
              editBtn.style.border = 'none';
              editBtn.style.cursor = 'pointer';
              editBtn.onclick = function(ev2) {
                ev2.stopPropagation();
                editingEventId = ev.id;
                document.getElementById('event-name').value = ev.subject;
                document.getElementById('event-day').value = ev.day;
                document.getElementById('event-time').value = ev.time_start;
                document.getElementById('event-type').value = ev.type;
                document.getElementById('event-desc').value = ev.description || '';
                modal.style.display = 'flex';
                menu.remove();
              };
              menu.appendChild(editBtn);
              // Delete option
              const delBtn = document.createElement('button');
              delBtn.innerHTML = '<span style="color:#f87171;font-weight:bold;">🗑️ Delete</span>';
              delBtn.style.background = 'none';
              delBtn.style.border = 'none';
              delBtn.style.cursor = 'pointer';
              delBtn.onclick = function(ev2) {
                ev2.stopPropagation();
                fetch(`http://localhost:3000/api/timetable/delete/${ev.id}`, {
                  method: 'DELETE',
                  credentials: 'include'
                })
                  .then(res => res.json())
                  .then(() => { menu.remove(); loadEvents(); });
              };
              menu.appendChild(delBtn);
              // Mark as complete option
              const markBtn = document.createElement('button');
              markBtn.innerHTML = '<span style="color:#22c55e;font-weight:bold;">✔️ Mark as Complete</span>';
              markBtn.style.background = 'none';
              markBtn.style.border = 'none';
              markBtn.style.cursor = 'pointer';
              markBtn.onclick = function(ev2) {
                ev2.stopPropagation();
                div.style.transition = 'opacity 0.5s';
                div.style.opacity = 0;
                menu.remove();
                setTimeout(() => {
                  fetch(`http://localhost:3000/api/timetable/delete/${ev.id}`, {
                    method: 'DELETE',
                    credentials: 'include'
                  })
                    .then(res => res.json())
                    .then(() => loadEvents());
                }, 500);
              };
              menu.appendChild(markBtn);
              // Position menu
              div.appendChild(menu);
              // Remove menu on click elsewhere
              setTimeout(() => {
                document.addEventListener('click', function handler() {
                  menu.remove();
                  document.removeEventListener('click', handler);
                });
              }, 0);
            };
            // Drag and drop handlers
            div.ondragstart = function(e) {
              e.dataTransfer.setData('event-id', ev.id);
            };
            cell.appendChild(div);
          }
        });
      });
  }

  // Make timetable cells droppable
  function setupDroppable() {
    const cells = timetableBody.querySelectorAll('td.timetable-cell');
    cells.forEach((cell, cellIdx) => {
      cell.ondragover = e => e.preventDefault();
      cell.ondrop = function(e) {
        e.preventDefault();
        const eventId = e.dataTransfer.getData('event-id');
        if (!eventId) return;
        // Find new day and hour
        const rowIdx = cell.parentElement.rowIndex;
        const colIdx = cell.cellIndex;
        const newDay = days[colIdx-1];
        const newTime = pad(rowIdx);
        // Get event details from backend
        fetch('http://localhost:3000/api/timetable/list', {
          method: 'GET', credentials: 'include'
        })
        .then(res => res.json())
        .then(events => {
          const ev = events.find(e => e.id == eventId);
          if (!ev) return;
          // Update event with new day/time
          fetch(`http://localhost:3000/api/timetable/update/${eventId}`, {
            method: 'PUT',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              subject: ev.subject,
              day: newDay,
              time_start: newTime+':00',
              time_end: pad((parseInt(newTime)+1)%24)+':00',
              type: ev.type,
              description: ev.description
            })
          }).then(() => loadEvents());
        });
      };
    });
  }

  // Add or edit event
  form.onsubmit = function(e) {
    e.preventDefault();
    const subject = document.getElementById('event-name').value.trim();
    const day = document.getElementById('event-day').value;
    const time_start = document.getElementById('event-time').value;
    const type = document.getElementById('event-type').value;
    const description = document.getElementById('event-desc').value.trim();
    const payload = { subject, day, time_start, time_end: pad((parseInt(time_start)+1)%24)+':00', type, description };
    if (!subject) return;
    if (editingEventId) {
      fetch(`http://localhost:3000/api/timetable/update/${editingEventId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(res => res.json())
        .then(() => {
          modal.style.display = 'none';
          form.reset();
          editingEventId = null;
          loadEvents();
        });
    } else {
      fetch('http://localhost:3000/api/timetable/add', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(res => res.json())
        .then(data => {
          if (data.id) {
            modal.style.display = 'none';
            form.reset();
            loadEvents();
          } else {
            alert(data.error || 'Failed to add event');
          }
        });
    }
  };

  loadEvents();
  setupDroppable();
});
