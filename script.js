// Redirigir si no ha pasado por la contraseña
if (localStorage.getItem("authenticated") !== "true") {
  window.location.href = "index.html";
}

const calendarEl = document.getElementById("calendar");

const date = new Date();
const month = date.getMonth();
const year = date.getFullYear();
const monthNames = ["Enero","Febrero","Marzo","Abril","Mayo","Junio",
                    "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

function createCalendar(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let html = `<h2>${monthNames[month]} ${year}</h2><div class="grid">`;
  for (let i = 0; i < firstDay; i++) html += `<div></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    html += `<div class="day" data-day="${d}">
              <span>${d}</span>
              <button onclick="addNote(${d})">+</button>
              <ul id="notes-${d}"></ul>
            </div>`;
  }
  html += `</div>`;
  calendarEl.innerHTML = html;
}
createCalendar(year, month);

function addNote(day) {
  const note = prompt("Escribe una nota (ej. Examen de mates a las 10:00, 1h)");
  if (note) {
    const list = document.getElementById(`notes-${day}`);
    const li = document.createElement("li");
    li.textContent = note;
    list.appendChild(li);
    // TODO: guardar en Firebase
  }
}
