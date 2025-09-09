// app.js
import {
  attivita,
  aggiungi,
  alterna,
  rimuovi,
  svuota,
  tutteFatte,
  rimuoviFatte
} from "./store.js";

let filtro = "tutte";
let ricerca = "";
let ordinamento = "data";

// --- Render ---
function render() {
  const lista = document.getElementById("taskList");
  lista.innerHTML = "";

  let elementi = [];
  for (const [id, a] of attivita) {
    if (filtro === "fatte" && !a.fatto) continue;
    if (filtro === "daFare" && a.fatto) continue;
    if (ricerca && !a.testo.toLowerCase().includes(ricerca.toLowerCase())) continue;
    elementi.push([id, a]);
  }

  if (ordinamento === "data") {
    elementi.sort((a, b) => b[1].creatoIl - a[1].creatoIl);
  } else if (ordinamento === "stato") {
    elementi.sort((a, b) => a[1].fatto - b[1].fatto || b[1].creatoIl - a[1].creatoIl);
  }

  if (elementi.length === 0) {
    lista.innerHTML = `<div class="text-center text-muted py-4">
      <i class="bi bi-inbox fs-2 d-block mb-2"></i>
      Nessuna attività
    </div>`;
  } else {
    for (const [id, a] of elementi) {
      const riga = document.createElement("div");
      riga.className = "d-flex justify-content-between align-items-center border rounded-4 p-2 mb-2 bg-white";
      riga.innerHTML = `
        <div class="form-check d-flex align-items-center">
          <input class="form-check-input me-2" type="checkbox" ${a.fatto ? "checked" : ""} id="chk_${id}">
          <label class="form-check-label ${a.fatto ? "text-decoration-line-through text-secondary" : ""}" for="chk_${id}">
            ${a.testo}
          </label>
        </div>
        <div class="d-flex align-items-center gap-2">
          <span class="badge bg-light text-dark">${new Date(a.creatoIl).toLocaleString()}</span>
          <button class="btn btn-sm btn-outline-danger"><i class="bi bi-x-lg"></i></button>
        </div>`;
      riga.querySelector("input").addEventListener("change", () => {
        alterna(id);
        render();
      });
      riga.querySelector("button").addEventListener("click", () => {
        rimuovi(id);
        render();
      });
      lista.appendChild(riga);
    }
  }

  // contatori
  let totale = 0, fatte = 0;
  for (const a of attivita.values()) {
    totale++;
    if (a.fatto) fatte++;
  }
  document.getElementById("counters").textContent = `${fatte} completate su ${totale}`;
}

// --- Eventi ---
document.getElementById("taskForm").addEventListener("submit", e => {
  e.preventDefault();
  const inp = document.getElementById("taskInput");
  aggiungi(inp.value);
  inp.value = "";
  render();
});

document.querySelectorAll("[data-filtro]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-filtro]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    filtro = btn.dataset.filtro;
    render();
  });
});

document.getElementById("searchInput").addEventListener("input", e => {
  ricerca = e.target.value;
  render();
});

document.getElementById("sortSelect").addEventListener("change", e => {
  ordinamento = e.target.value;
  render();
});

document.getElementById("markAllBtn").addEventListener("click", () => { tutteFatte(); render(); });
document.getElementById("removeDoneBtn").addEventListener("click", () => { rimuoviFatte(); render(); });
document.getElementById("clearAllBtn").addEventListener("click", () => { svuota(); render(); });

// --- Promises e fetch ---
function caricaDaAPI() {
  return fetch("https://jsonplaceholder.typicode.com/todos?_limit=5")
    .then(r => r.json())
    .then(dati => {
      dati.forEach(todo => {
        const id = "api_" + todo.id;
        attivita.set(id, {
          id,
          testo: todo.title,
          fatto: todo.completed,
          creatoIl: Date.now()
        });
      });
      render();
    })
    .catch(err => console.error("Errore nel fetch:", err));
}

function aggiungiFakePost() {
  const nuovo = { title: "Attività finta dal server", completed: false };
  fetch("https://jsonplaceholder.typicode.com/todos", {
    method: "POST",
    body: JSON.stringify(nuovo),
    headers: { "Content-Type": "application/json" }
  })
    .then(r => r.json())
    .then(todo => {
      const id = "post_" + todo.id;
      attivita.set(id, {
        id,
        testo: todo.title,
        fatto: todo.completed,
        creatoIl: Date.now()
      });
      render();
    })
    .catch(err => console.error("Errore POST:", err));
}

document.getElementById("loadApiBtn").addEventListener("click", caricaDaAPI);
document.getElementById("fakePostBtn").addEventListener("click", aggiungiFakePost);

// Primo render
render();
