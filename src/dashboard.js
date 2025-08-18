// dashboard.js: Handles user session and timetable rendering

document.addEventListener('DOMContentLoaded', function() {
  // 1. Check user session
  fetch('http://localhost:3000/api/auth/me', {
    method: 'GET',
    credentials: 'include'
  })
    .then(res => res.json())
    .then(data => {
      if (!data.user) {
        window.location.href = 'login.html';
        return;
      }
      document.getElementById('welcome').textContent = `Welcome, ${data.user.email}`;
      loadTimetable();
    });

  // 2. Load timetable entries
  function loadTimetable() {
    fetch('http://localhost:3000/api/timetable/list', {
      method: 'GET',
      credentials: 'include'
    })
      .then(res => res.json())
      .then(entries => {
        const table = document.getElementById('timetable');
        table.innerHTML = '<tr><th>Subject</th><th>Day</th><th>Start</th><th>End</th><th>Action</th></tr>';
        entries.forEach(entry => {
          const row = document.createElement('tr');
          row.innerHTML = `
            <td>${entry.subject}</td>
            <td>${entry.day}</td>
            <td>${entry.time_start}</td>
            <td>${entry.time_end}</td>
            <td>
              <button data-id="${entry.id}" class="edit-btn">Edit</button>
              <button data-id="${entry.id}" class="delete-btn">Delete</button>
            </td>
          `;
          table.appendChild(row);
        });
        // Attach delete handlers
        table.querySelectorAll('.delete-btn').forEach(btn => {
          btn.onclick = function() {
            const id = this.getAttribute('data-id');
            fetch(`http://localhost:3000/api/timetable/delete/${id}`, {
              method: 'DELETE',
              credentials: 'include'
            })
              .then(res => res.json())
              .then(() => loadTimetable());
          };
        });
        // Attach edit handlers
        table.querySelectorAll('.edit-btn').forEach(btn => {
          btn.onclick = function() {
            const id = this.getAttribute('data-id');
            const row = btn.closest('tr');
            const tds = row.querySelectorAll('td');
            // Save original values
            const orig = {
              subject: tds[0].textContent,
              day: tds[1].textContent,
              time_start: tds[2].textContent,
              time_end: tds[3].textContent
            };
            // Replace cells with inputs
            tds[0].innerHTML = `<input type="text" value="${orig.subject}">`;
            tds[1].innerHTML = `<input type="text" value="${orig.day}">`;
            tds[2].innerHTML = `<input type="text" value="${orig.time_start}">`;
            tds[3].innerHTML = `<input type="text" value="${orig.time_end}">`;
            tds[4].innerHTML = `<button class="save-btn" data-id="${id}">Save</button>`;
            // Save handler
            tds[4].querySelector('.save-btn').onclick = function() {
              const subject = tds[0].querySelector('input').value;
              const day = tds[1].querySelector('input').value;
              const time_start = tds[2].querySelector('input').value;
              const time_end = tds[3].querySelector('input').value;
              fetch(`http://localhost:3000/api/timetable/update/${id}`, {
                method: 'PUT',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subject, day, time_start, time_end })
              })
                .then(res => res.json())
                .then(() => loadTimetable());
            };
          };
        });
      });
  }
  // 3. Handle add timetable form submission
  const form = document.getElementById('timetableForm');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      const subject = form.querySelector('[name="subject"]').value;
      const day = form.querySelector('[name="day"]').value;
      const time_start = form.querySelector('[name="startTime"]').value;
      const time_end = form.querySelector('[name="endTime"]').value;
      fetch('http://localhost:3000/api/timetable/add', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, day, time_start, time_end })
      })
        .then(res => res.json())
        .then(data => {
          if (data.id) {
            form.reset();
            loadTimetable();
          } else {
            alert(data.error || 'Failed to add timetable entry');
          }
        })
        .catch(() => alert('Error adding timetable entry'));
    });
  }
  // 4. Logout button handler
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function() {
      fetch('http://localhost:3000/api/auth/logout', {
        method: 'GET',
        credentials: 'include'
      })
        .then(res => res.json())
        .then(() => {
          window.location.href = 'login.html';
        });
    });
  }
});
