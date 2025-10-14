// ---------------- Autenticación ----------------
if (localStorage.getItem("authenticated") !== "true") {
  window.location.href = "index.html";
}

// Recuperar nombre de usuario
const username = localStorage.getItem("username") || "Anónimo";

// ---------------- Firebase ----------------
import { db } from "./firebase-config.js";
import { collection, addDoc, onSnapshot, getDocs, query, where, doc, deleteDoc } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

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
              <div class="month-buttons">
                <button id="prevMonth">&lt;</button>
                <button id="nextMonth">&gt;</button>
              </div>
              <div class="grid">`;

  for (let i = 0; i < firstDay; i++) html += `<div></div>`;

  for (let d = 1; d <= daysInMonth; d++) {
    html += `<div class="day" data-day="${d}">
               <span>${d}</span>
               <button class="add-btn" data-day="${d}">+</button>
               <ul id="notes-${d}" class="notes-list"></ul>
             </div>`;
  }

  html += `</div>`;
  calendarEl.innerHTML = html;

  // Botones de cambio de mes
  document.getElementById("prevMonth").addEventListener("click", () => changeMonth(-1));
  document.getElementById("nextMonth").addEventListener("click", () => changeMonth(1));

  // Botones para agregar nota
  document.querySelectorAll(".add-btn").forEach(btn => {
    btn.addEventListener("click", () => addNote(Number(btn.dataset.day)));
  });

  // Cargar notas existentes
  await loadNotes(year, month);
}

// ---------------- Cambiar mes ----------------
function changeMonth(delta) {
  month += delta;
  if (month < 0) { month = 11; year--; }
  else if (month > 11) { month = 0; year++; }
  createCalendar(year, month);
}

// ---------------- Cargar notas existentes ----------------
async function loadNotes(year, month) {
  const q = query(notasRef, where("mes", "==", month + 1), where("año", "==", year));
  const snapshot = await getDocs(q);

  snapshot.forEach(docSnap => {
    const nota = docSnap.data();
    const list = document.getElementById(`notes-${nota.dia}`);
    if (list) {
      const li = document.createElement("li");
      li.textContent = `${nota.texto} (por ${nota.usuario})`;
      li.dataset.id = docSnap.id;
      li.addEventListener("click", () => eliminarNota(li.dataset.id, li));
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
        if (![...list.children].some(li => li.textContent.startsWith(nota.texto))) {
          const li = document.createElement("li");
          li.textContent = `${nota.texto} (por ${nota.usuario})`;
          li.dataset.id = change.doc.id;
          li.addEventListener("click", () => eliminarNota(li.dataset.id, li));
          list.appendChild(li);
        }
      }
    }
  });
});

// ---------------- Guardar notas ----------------
async function guardarNota(dia, texto) {
  const docRef = await addDoc(notasRef, {
    dia: dia,
    texto: texto,
    mes: month + 1,
    año: year,
    usuario: username
  });
  return docRef.id;
}

// ---------------- Agregar nota ----------------
async function addNote(day) {
  const note = prompt("Escribe una nota (haz clic en una nota para eliminarla)");
  if (note) {
    const list = document.getElementById(`notes-${day}`);
    const li = document.createElement("li");
    li.textContent = `${note} (por ${username})`;

    const id = await guardarNota(day, note);
    li.dataset.id = id;
    li.addEventListener("click", () => eliminarNota(id, li));

    list.appendChild(li);
  }
}

// ---------------- Eliminar nota ----------------
async function eliminarNota(id, liElement) {
  if (confirm("¿Eliminar esta nota?")) {
    await deleteDoc(doc(db, "notas", id));
    liElement.remove();
  }
}

// ---------------- Inicializar calendario ----------------
createCalendar(year, month);

// ---------------- Hacer que addNote sea accesible desde HTML ----------------
window.addNote = addNote;
