const token = localStorage.getItem("token");

if(!token){
    window.location.href = "login.html";
}

function parseJwt (token) {
    try {
        const payload = token.split('.')[1];
        const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
        return JSON.parse(decodeURIComponent(escape(decoded)));
    } catch (e) {
        return null;
    }
}

async function cargarServiciosAgenda(){
    try{
        const response = await fetch(`${API_URL}/api/servicios`);
        let servicios = await response.json();

        const byName = {};
        servicios.forEach(servicio => {
            const key = (servicio.nombre || '').toString().trim().toLowerCase();
            if (key && !byName[key]) {
                byName[key] = servicio;
            }
        });

        servicios = Object.values(byName);
        const select = document.getElementById("servicio");
        select.innerHTML = '<option value="">-- Selecciona un servicio --</option>';

        servicios.forEach(servicio=>{
            select.innerHTML += `<option value="${servicio.id}" data-duracion="${servicio.duracion_minutos}">${servicio.nombre}</option>`;
        });
    }catch(error){
        console.log(error);
    }
}

async function cargarHorariosDisponibles() {
    const fecha = document.getElementById("fecha").value;
    const servicio_id = document.getElementById("servicio").value;
    const horaSelect = document.getElementById("hora");

    if (!fecha || !servicio_id) {
        horaSelect.innerHTML = '<option value="">-- Selecciona servicio y fecha --</option>';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/citas/disponibilidad?fecha=${fecha}&servicio_id=${servicio_id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.ok) {
            const horarios = await response.json();
            horaSelect.innerHTML = '';
            if (horarios.length === 0) {
                horaSelect.innerHTML = '<option value="">No hay horarios disponibles</option>';
            } else {
                horarios.forEach(h => {
                    horaSelect.innerHTML += `<option value="${h}">${h}</option>`;
                });
            }
        } else {
            horaSelect.innerHTML = '<option value="">Error cargando horarios</option>';
        }
    } catch (error) {
        console.log(error);
        horaSelect.innerHTML = '<option value="">Error cargando horarios</option>';
    }
}

async function cargarCitas() {
    try {
        const response = await fetch(`${API_URL}/api/citas/mis-citas`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const citas = await response.json();
        const container = document.getElementById("citas-container");
        container.innerHTML = "";

        const user = parseJwt(token);
        const isAdmin = user && user.rol === 'admin';

        if (citas.length === 0) {
            container.innerHTML = '<p class="text-muted">No tienes citas agendadas.</p>';
            return;
        }

        citas.forEach(cita => {
            const statusColor = {
                'pendiente': 'warning',
                'confirmada': 'info',
                'completada': 'success',
                'cancelada': 'danger'
            }[cita.estado] || 'secondary';

            container.innerHTML += `
                <div class="card mb-3" data-cita-id="${cita.id}">
                    <div class="card-body">
                        <h5 class="card-title">${cita.servicio_nombre}</h5>
                        <p class="card-text">
                            <strong>Fecha:</strong> ${cita.fecha}<br>
                            <strong>Hora:</strong> ${cita.hora}<br>
                            <strong>Duración:</strong> ${cita.duracion_minutos} min<br>
                            <strong>Precio:</strong> $${cita.precio}<br>
                            <strong>Estado:</strong> <span class="badge bg-${statusColor}">${cita.estado}</span>
                        </p>
                        ${cita.notas ? `<p class="card-text"><small class="text-muted">Notas: ${cita.notas}</small></p>` : ''}
                        <div class="mt-2">
                            ${cita.estado === 'pendiente' ? `
                                <button class="btn btn-sm btn-danger me-2 btn-cancelar">Cancelar</button>
                                ${isAdmin ? `
                                    <select class="form-select form-select-sm d-inline-block w-auto estado-select">
                                        <option value="">Cambiar estado...</option>
                                        <option value="confirmada">Confirmar</option>
                                        <option value="completada">Completada</option>
                                    </select>
                                ` : ''}
                            ` : `
                                ${isAdmin ? `
                                    <select class="form-select form-select-sm d-inline-block w-auto estado-select">
                                        <option value="">Cambiar estado...</option>
                                        <option value="confirmada">Confirmar</option>
                                        <option value="completada">Completada</option>
                                        <option value="cancelada">Cancelada</option>
                                    </select>
                                ` : ''}
                            `}
                        </div>
                    </div>
                </div>
            `;
        });

        // Attach event listeners
        document.querySelectorAll('.btn-cancelar').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const card = e.target.closest('[data-cita-id]');
                const id = card.getAttribute('data-cita-id');
                if (!confirm('¿Deseas cancelar esta cita?')) return;
                try {
                    const res = await fetch(`${API_URL}/api/citas/${id}/cancelar`, {
                        method: 'PUT',
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    if (res.ok) {
                        alert('Cita cancelada');
                        cargarCitas();
                    } else {
                        const data = await res.json();
                        alert(data.error || 'No se pudo cancelar la cita');
                    }
                } catch (err) {
                    console.error(err);
                    alert('Error al cancelar');
                }
            });
        });

        document.querySelectorAll('.estado-select').forEach(select => {
            select.addEventListener('change', async (e) => {
                const estado = e.target.value;
                if (!estado) return;
                const card = e.target.closest('[data-cita-id]');
                const id = card.getAttribute('data-cita-id');
                try {
                    const res = await fetch(`${API_URL}/api/citas/${id}/estado`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                        body: JSON.stringify({ estado })
                    });
                    if (res.ok) {
                        alert('Estado actualizado');
                        cargarCitas();
                    } else {
                        const data = await res.json();
                        alert(data.error || 'No se pudo actualizar el estado');
                    }
                } catch (err) {
                    console.error(err);
                    alert('Error al actualizar estado');
                }
            });
        });

    } catch (error) {
        console.log(error);
    }
}

cargarServiciosAgenda();
cargarCitas();

// Listeners para cargar horarios disponibles
document.getElementById("servicio").addEventListener("change", cargarHorariosDisponibles);
document.getElementById("fecha").addEventListener("change", cargarHorariosDisponibles);

const formAgenda = document.getElementById("agenda-form");
if(formAgenda){
    formAgenda.addEventListener("submit", async(e)=>{
        e.preventDefault();

        const servicio_id = document.getElementById("servicio").value;
        const fecha = document.getElementById("fecha").value;
        const hora = document.getElementById("hora").value;
        const notas = document.getElementById("notas").value;

        if (!servicio_id || !fecha || !hora) {
            alert("Por favor completa todos los campos requeridos");
            return;
        }

        try{
            const response = await fetch(`${API_URL}/api/citas`,{
                method:"POST",
                headers:{
                    "Content-Type":"application/json",
                    Authorization:`Bearer ${token}`
                },
                body:JSON.stringify({
                    servicio_id,
                    fecha,
                    hora,
                    notas
                })
            });

            const data = await response.json();

            if(response.ok){
                alert("Cita agendada");
                formAgenda.reset();
                document.getElementById("hora").innerHTML = '<option value="">-- Cargando horarios --</option>';
                cargarCitas();
            }else{
                alert(data.error);
            }

        }catch(error){
            console.log(error);
            alert("Error al agendar cita");
        }
    });
}