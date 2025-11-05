// ==== Obtener usuario logueado en dashboard ====
if (window.location.pathname.includes("dashboard.html")) {
  fetch("/me")
    .then(res => res.json())
    .then(user => {
      document.getElementById("user-info").textContent =
        `Hola, ${user.nombre} (${user.comuna})`;
    })
    .catch(() => {
      document.getElementById("user-info").textContent =
        "Error al cargar tus datos.";
    });
}

// ==== Lógica de reservar ====
if (window.location.pathname.includes("reservar.html")) {
  const comunaSelect = document.getElementById("comuna");
  const centroSelect = document.getElementById("centro");
  const doctorSelect = document.getElementById("doctor");

  // Datos simulados (estos vendrán de MongoDB en backend)
  const comunas = ["Santiago Centro", "Providencia", "Ñuñoa"];
  const centros = {
    "Santiago Centro": ["CESFAM 1", "Consultorio Matta"],
    "Providencia": ["Consultorio Salvador", "Centro Integral"],
    "Ñuñoa": ["CESFAM Ñuñoa", "Clínica Familiar"]
  };
  const doctores = {
    "CESFAM 1": ["Dr. Pérez - Médico General", "Dra. Soto - Pediatra"],
    "Consultorio Matta": ["Dr. Ramírez - Ginecólogo"],
    "Consultorio Salvador": ["Dr. Morales - Traumatólogo"],
    "Centro Integral": ["Dra. Fernández - Psicóloga"],
    "CESFAM Ñuñoa": ["Dr. Araya - Médico General"],
    "Clínica Familiar": ["Dra. Torres - Nutricionista"]
  };

  // Poblar comunas
  comunas.forEach(c => {
    let opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    comunaSelect.appendChild(opt);
  });

  comunaSelect.addEventListener("change", () => {
    centroSelect.innerHTML = "";
    doctorSelect.innerHTML = "";
    centros[comunaSelect.value].forEach(ct => {
      let opt = document.createElement("option");
      opt.value = ct;
      opt.textContent = ct;
      centroSelect.appendChild(opt);
    });
  });

  centroSelect.addEventListener("change", () => {
    doctorSelect.innerHTML = "";
    doctores[centroSelect.value].forEach(dc => {
      let opt = document.createElement("option");
      opt.value = dc;
      opt.textContent = dc;
      doctorSelect.appendChild(opt);
    });
  });
}

function confirmarHora() {
  const doctor = document.getElementById("doctor").value;
  const fecha = document.getElementById("fecha").value;
  const hora = document.getElementById("hora").value;

  if (!doctor || !fecha || !hora) {
    alert("Por favor, completa todos los campos");
    return;
  }

  alert(`✅ Hora reservada con ${doctor} el ${fecha} a las ${hora}`);
}
