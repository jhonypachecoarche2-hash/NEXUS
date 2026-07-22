// 1. Importamos Firebase desde su CDN oficial
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, push, onValue, remove, child } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

// 2. Configuración de Firebase (Asegúrate de colocar tus credenciales reales si usas la nube)
const firebaseConfig = {
  // apiKey: "TU_API_KEY",
  // authDomain: "TU_PROYECTO.firebaseapp.com",
  // databaseURL: "https://TU_PROYECTO.firebaseio.com",
  // projectId: "TU_PROYECTO",
  // storageBucket: "TU_PROYECTO.appspot.com",
  // messagingSenderId: "TU_SENDER",
  // appId: "TU_APP"
};

// Inicializamos la Base de Datos
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const movimientosRef = ref(db, 'movimientos');
const truequesRef = ref(db, 'trueques');

// Sistema de Notificaciones UI (Toast)
function notificar(mensaje) {
  const contenedor = document.getElementById('toast-container');
  if (!contenedor) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerText = mensaje;
  contenedor.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// === MÓDULO: PRESUPUESTO ===

// Guardar movimiento
const btnGuardarMov = document.getElementById("btn-guardar-mov");
if (btnGuardarMov) {
  btnGuardarMov.addEventListener("click", () => {
    const descInput = document.getElementById("desc-mov");
    const montoInput = document.getElementById("monto-mov");
    const tipoInput = document.getElementById("tipo-mov");

    const desc = descInput.value.trim();
    const monto = Number(montoInput.value);
    const tipo = tipoInput.value;

    if (!desc || isNaN(monto) || monto <= 0) {
      notificar("⚠️ Datos inválidos en presupuesto.");
      return;
    }

    push(movimientosRef, { desc, monto, tipo });
    
    descInput.value = "";
    montoInput.value = "";
    notificar("✅ Movimiento guardado en la nube");
  });
}

// Escuchar movimientos en Tiempo Real
onValue(movimientosRef, (snapshot) => {
  const contenedor = document.getElementById("lista-movimientos");
  const saldoEl = document.getElementById("saldo-total");
  if (!contenedor || !saldoEl) return;

  contenedor.innerHTML = "";
  let saldo = 0;
  
  if (snapshot.exists()) {
    const datos = snapshot.val();
    // Invertimos para que el más nuevo salga arriba
    Object.entries(datos).reverse().forEach(([id, m]) => {
      saldo += m.tipo === 'ingreso' ? m.monto : -m.monto;
      contenedor.innerHTML += `
        <div class="card ${m.tipo}">
          <h3>${m.desc}</h3>
          <p>${m.tipo.toUpperCase()} • <b>S/ ${m.monto.toFixed(2)}</b></p>
          <button class="btn-eliminar" data-id="${id}" data-tipo="mov">Borrar</button>
        </div>
      `;
    });
  }

  saldoEl.innerText = `S/ ${saldo.toFixed(2)}`;
  saldoEl.style.color = saldo >= 0 ? "var(--success)" : "var(--danger)";
});

// === MÓDULO: TRUEQUES ===

// Guardar trueque
const btnGuardarTrueque = document.getElementById("btn-guardar-trueque");
if (btnGuardarTrueque) {
  btnGuardarTrueque.addEventListener("click", () => {
    const tituloInput = document.getElementById("t-titulo");
    const descInput = document.getElementById("t-desc");
    const buscaInput = document.getElementById("t-busca");

    const titulo = tituloInput.value.trim();
    const desc = descInput.value.trim();
    const busca = buscaInput.value.trim();

    if (!titulo || !desc || !busca) {
      notificar("⚠️ Faltan datos en el trueque.");
      return;
    }

    push(truequesRef, { titulo, desc, busca });
    
    tituloInput.value = "";
    descInput.value = "";
    buscaInput.value = "";
    notificar("🎉 Trueque publicado en línea");
  });
}

// Escuchar trueques en Tiempo Real
onValue(truequesRef, (snapshot) => {
  const contenedor = document.getElementById("lista-trueques");
  if (!contenedor) return;

  contenedor.innerHTML = "";
  
  if (snapshot.exists()) {
    const datos = snapshot.val();
    Object.entries(datos).reverse().forEach(([id, t]) => {
      contenedor.innerHTML += `
        <div class="card" style="border-left-color: #c084fc;">
          <h3>${t.titulo}</h3>
          <p>${t.desc}</p>
          <p style="color: white; margin-top: 5px;">🔄 <b>Busca:</b> ${t.busca}</p>
          <button class="btn-eliminar" data-id="${id}" data-tipo="trueque">Borrar</button>
        </div>
      `;
    });
  }
});

// === ELIMINAR (Delega los clics de cualquier botón borrar de manera global) ===
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("btn-eliminar")) {
    const id = e.target.dataset.id;
    const tipo = e.target.dataset.tipo;
    
    if (tipo === "mov") {
      remove(child(movimientosRef, id));
    } else if (tipo === "trueque") {
      remove(child(truequesRef, id));
    }
    
    notificar("🗑️ Elemento borrado de la nube");
  }
});