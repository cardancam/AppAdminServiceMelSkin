const token = localStorage.getItem("token");
let serviciosAgenda = [];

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
        serviciosAgenda = servicios;
        const select = document.getElementById("servicio");
        if (!select) return;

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
        if (!container) return;
        container.innerHTML = "";

        const user = parseJwt(token);
        const isAdmin = user && user.rol === 'admin';

        if (!Array.isArray(citas) || citas.length === 0) {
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
                            ${cita.estado !== 'cancelada' ? `
                                <button class="btn btn-sm btn-danger me-2 btn-cancelar">Cancelar</button>
                                <button class="btn btn-sm btn-secondary me-2 btn-editar">Editar</button>
                            ` : ''}
                            ${cita.estado !== 'cancelada' && cita.estado !== 'completada' ? `
                                <button class="btn btn-sm btn-success me-2 btn-marcar-completa">Finalizar</button>
                            ` : ''}
                            ${isAdmin || cita.estado !== 'cancelada' ? `
                                <select class="form-select form-select-sm d-inline-block w-auto estado-select">
                                    <option value="">Cambiar estado...</option>
                                    <option value="pendiente">Pendiente</option>
                                    <option value="confirmada">Confirmada</option>
                                    <option value="completada">Completada</option>
                                    <option value="cancelada">Cancelada</option>
                                </select>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        });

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

        document.querySelectorAll('.btn-editar').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const card = e.target.closest('[data-cita-id]');
                const id = card.getAttribute('data-cita-id');
                const cita = citas.find(c => String(c.id) === String(id));
                if (!cita) return;
                await editarCita(cita);
            });
        });

        document.querySelectorAll('.btn-marcar-completa').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const card = e.target.closest('[data-cita-id]');
                const id = card.getAttribute('data-cita-id');
                if (!confirm('Marcar esta cita como completada?')) return;
                try {
                    const res = await fetch(`${API_URL}/api/citas/${id}/estado`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                        body: JSON.stringify({ estado: 'completada' })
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

async function editarCita(cita) {
    if (!serviciosAgenda.length) {
        alert('No se encontraron servicios para editar la cita.');
        return;
    }

    const servicioTexto = serviciosAgenda.map(s => `${s.id}: ${s.nombre}`).join('\n');
    alert(`Servicios disponibles:\n${servicioTexto}`);

    const servicioInput = prompt('Ingresa el ID del servicio (deja vacío para mantener el actual):', cita.servicio_id);
    if (servicioInput === null) return;

    const servicio_id = servicioInput.trim() ? Number(servicioInput.trim()) : undefined;
    if (servicio_id !== undefined && isNaN(servicio_id)) {
        alert('ID de servicio inválido');
        return;
    }

    const fechaInput = prompt('Nueva fecha (AAAA-MM-DD, deja vacío para mantener la actual):', cita.fecha ? cita.fecha.split('T')[0] : '');
    if (fechaInput === null) return;
    const fecha = fechaInput.trim() ? fechaInput.trim() : undefined;

    const horaInput = prompt('Nueva hora (HH:MM, deja vacío para mantener la actual):', cita.hora ? cita.hora.substring(0, 5) : '');
    if (horaInput === null) return;
    const hora = horaInput.trim() ? horaInput.trim() : undefined;

    const notasInput = prompt('Notas (deja vacío para mantener las actuales):', cita.notas || '');
    if (notasInput === null) return;
    const notas = notasInput.trim() ? notasInput.trim() : undefined;

    if (!servicio_id && !fecha && !hora && notas === undefined) {
        alert('No se hicieron cambios.');
        return;
    }

    if (fecha && !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(fecha)) {
        alert('Formato de fecha inválido');
        return;
    }

    if (hora && !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) {
        alert('Formato de hora inválido');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/citas/${cita.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ servicio_id, fecha, hora, notas })
        });
        const data = await response.json();

        if (response.ok) {
            alert('Cita actualizada correctamente');
            cargarCitas();
        } else {
            alert(data.error || 'No fue posible actualizar la cita');
        }
    } catch (err) {
        console.error(err);
        alert('Error de conexión al actualizar la cita');
    }
}

cargarServiciosAgenda();
cargarCitas();

// Listeners para cargar horarios disponibles
const servicioSelect = document.getElementById("servicio");
const fechaInput = document.getElementById("fecha");
if (servicioSelect) servicioSelect.addEventListener("change", cargarHorariosDisponibles);
if (fechaInput) fechaInput.addEventListener("change", cargarHorariosDisponibles);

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