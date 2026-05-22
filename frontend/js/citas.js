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
        const isAdmin = user && user.role === 'admin';

        citas.forEach(cita=>{

            container.innerHTML += `

                <div class="card p-4 mb-3" data-cita-id="${cita.id}">

                    <h4>${cita.servicio_nombre}</h4>

                    <p>Fecha: ${cita.fecha}</p>

                    <p>Hora: ${cita.hora}</p>

                    <p>Estado: <strong>${cita.estado}</strong></p>

                    <div class="mt-2">
                        ${cita.estado === 'pendiente' ? `<button class="btn btn-sm btn-danger me-2 btn-cancelar">Cancelar</button>` : ''}
                        ${isAdmin ? `<button class="btn btn-sm btn-success me-2 btn-marcar-completa">Marcar completada</button>` : ''}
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

    }catch(error){

        console.log(error);

    }
}

cargarCitas();