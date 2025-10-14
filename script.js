// ---------------- Autenticación ----------------
if (localStorage.getItem("authenticated") !== "true") {
  window.location.href = "index.html";
}
const username = localStorage.getItem("username");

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
               <div class="add-note-container">
                 <input type="text" class="note-input" placeholder="Añadir nota..."/>
                 <button class="add-btn" data-day="${d}">+</button>
               </div>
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
    btn.addEventListener("click", () => {
      const day = Number(btn.dataset.day);
      const input = btn.previousElementSibling;
      const noteText = input.value.trim();
      if (noteText) addNote(day, noteText);
      input.value = "";
    });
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
  const q = query(
    notasRef, 
    where("mes", "==", month + 1), 
    where("año", "==", year),
    where("usuario", "==", username)
  );
  const snapshot = await getDocs(q);

  // Limpiar listas para evitar duplicados
  document.querySelectorAll(".notes-list").forEach(ul => ul.innerHTML = "");

  snapshot.forEach(docSnap => {
    const nota = docSnap.data();
    const list = document.getElementById(`notes-${nota.dia}`);
    if (list) {
      const li = document.createElement("li");
      li.textContent = `${nota.texto} (${nota.usuario})`; // Mostrar quien la puso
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
    if (nota.mes === month + 1 && nota.año === year && nota.usuario === username) {
      const list = document.getElementById(`notes-${nota.dia}`);
      if (list) {
        // Evitar duplicados
        if (![...list.children].some(li => li.textContent === `${nota.texto} (${nota.usuario})`)) {
          const li = document.createElement("li");
          li.textContent = `${nota.texto} (${nota.usuario})`;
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
async function addNote(day, noteText) {
  if (noteText) {
    const list = document.getElementById(`notes-${day}`);
    const li = document.createElement("li");
    li.textContent = `${noteText} (${username})`; // Mostrar usuario

    const id = await guardarNota(day, noteText);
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
window.addNote = addNote;
