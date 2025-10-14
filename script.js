// ---------------- Autenticación ----------------
if (localStorage.getItem("authenticated") !== "true") {
  window.location.href = "index.html";
}

// ---------------- Firebase ----------------
import { db } from "./firebase-config.js";
import { collection, addDoc, onSnapshot, getDocs, query, where } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// Colección de notas
const notasRef = collection(db, "notas");

// ---------------- Calendario ----------------
const calendarEl = document.getElementById("calendar");
const monthNames = ["Enero","Febrero","Marzo","Abril","Mayo","Junio",
                    "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

let currentDate = new Date();
let month = currentDate.getMonth();
let year = currentDate.getFullYear();

// Crear calendario
async function createCalendar(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let html = `<h2>${monthNames[month]} ${year}</h2>
              <button id="prevMonth">&lt;</button>
              <button id="nextMonth">&gt;</button>
              <div class="grid">`;

  for (let i = 0; i < firstDay; i++) html += `<div></div>`;

  for (let d = 1; d <= daysInMonth; d++) {
    html += `<div class="day" data-day="${d}">
               <span>${d}</span>
               <button onclick="addNote(${d})">+</button>
               <ul id="notes-${d}" class="notes-list"></ul>
             </div>`;
  }

  html += `</div>`;
  calendarEl.innerHTML = html;

  // Botones de cambio de mes
  document.getElementById("prevMonth").addEventListener("click", () => changeMonth(-1));
  document.getElementById("nextMonth").addEventListener("click", () => changeMonth(1));

  // Cargar notas existentes del mes
  await loadNotes(year, month);
}

// ---------------- Cambiar mes ----------------
function changeMonth(delta) {
  month += delta;
  if (month < 0) {
    month = 11;
    year--;
  } else if (month > 11) {
    month = 0;
    year++;
  }
  createCalendar(year, month);
}

// ---------------- Cargar notas existentes ----------------
async function loadNotes(year, month) {
  const q = query(notasRef, where("mes", "==", month + 1), where("año", "==", year));
  const snapshot = await getDocs(q);

  snapshot.forEach(doc => {
    const nota = doc.data();
    const list = document.getElementById(`notes-${nota.dia}`);
    if (list) {
      const li = document.createElement("li");
      li.textContent = nota.texto;
      list.appendChild(li);
    }
  });
}

// ---------------- Escuchar notas en tiempo real ----------------
onSnapshot(notasRef, (snapshot) => {
  snapshot.docChanges().forEach(change => {
    const nota = change.doc.data();
    if (nota.mes === month + 1 && nota.año === year) {
      const list = document.getElementById(`notes-${nota.dia}`);
      if (list) {
        const li = document.createElement("li");
        li.textContent = nota.texto;
        list.appendChild(li);
      }
    }
  });
});

// ---------------- Guardar notas ----------------
async function guardarNota(dia, texto) {
  await addDoc(notasRef, {
    dia: dia,
    texto: texto,
    mes: month + 1,
    año: year
  });
}

// ---------------- Agregar nota desde prompt ----------------
function addNote(day) {
  const note = prompt("Escribe una nota (ej. Examen de mates a las 10:00, 1h)");
  if (note) {
    const list = document.getElementById(`notes-${day}`);
    const li = document.createElement("li");
    li.textContent = note;
    list.appendChild(li);

    // Guardar en Firebase
    guardarNota(day, note);
  }
}

// ---------------- Inicializar calendario ----------------
createCalendar(year, month);
