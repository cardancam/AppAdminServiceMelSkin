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

async function cargarCitas(){

    try{

        const response = await fetch(`${API_URL}/api/citas/mis-citas`,{

            headers:{
                Authorization:`Bearer ${token}`
            }

        });

        const citas = await response.json();

        const container = document.getElementById("citas-container");

        container.innerHTML = "";

        const user = parseJwt(token);
        const isAdmin = user && user.rol === 'admin';

        citas.forEach(cita=>{
            const puedeModificar = cita.estado !== 'cancelada';
            const puedeCompletar = cita.estado !== 'cancelada' && cita.estado !== 'completada';

            container.innerHTML += `
                <div class="card p-4 mb-3" data-cita-id="${cita.id}">
                    <h4>${cita.servicio_nombre}</h4>
                    <p>Fecha: ${cita.fecha}</p>
                    <p>Hora: ${cita.hora}</p>
                    <p>Estado: <strong>${cita.estado}</strong></p>
                    ${cita.notas ? `<p>Notas: ${cita.notas}</p>` : ''}
                    <div class="mt-2">
                        ${puedeModificar ? `<button class="btn btn-sm btn-danger me-2 btn-cancelar">Cancelar</button><button class="btn btn-sm btn-secondary me-2 btn-editar">Editar</button>` : ''}
                        ${puedeCompletar ? `<button class="btn btn-sm btn-success me-2 btn-marcar-completa">Marcar completada</button>` : ''}
                    </div>
                </div>
            `;
        });

        // attach event listeners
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

        document.querySelectorAll('.btn-editar').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const card = e.target.closest('[data-cita-id]');
                const id = card.getAttribute('data-cita-id');
                const cita = citas.find(c => String(c.id) === String(id));
                if (!cita) return;
                await editarCita(cita);
            });
        });

    }catch(error){

        console.log(error);

    }
}

async function editarCita(cita) {
    const fechaInput = prompt('Nueva fecha (AAAA-MM-DD) para esta cita:', cita.fecha ? cita.fecha.split('T')[0] : '');
    if (fechaInput === null) return;
    const fecha = fechaInput.trim() || undefined;

    const horaInput = prompt('Nueva hora (HH:MM) para esta cita:', cita.hora ? cita.hora.substring(0, 5) : '');
    if (horaInput === null) return;
    const hora = horaInput.trim() || undefined;

    const notasInput = prompt('Notas (deja vacío para mantener las actuales):', cita.notas || '');
    if (notasInput === null) return;
    const notas = notasInput.trim() || undefined;

    if (!fecha && !hora && notas === undefined) {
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
            body: JSON.stringify({ fecha, hora, notas })
        });
        const data = await response.json();

        if (response.ok) {
            alert('Cita actualizada');
            cargarCitas();
        } else {
            alert(data.error || 'No fue posible actualizar la cita');
        }
    } catch (err) {
        console.error(err);
        alert('Error de conexión al actualizar la cita');
    }
}

cargarCitas();