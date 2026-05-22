const token = localStorage.getItem("token");

if(!token){

    window.location.href = "login.html";
}

async function cargarAdminCitas(){

    try{

<<<<<<< Updated upstream
        const response = await fetch(`${API_URL}/admin/citas`,{
=======
        const response = await fetch(`${API_URL}/api/citas`,{
>>>>>>> Stashed changes

            headers:{
                Authorization:`Bearer ${token}`
            }

        });

        const citas = await response.json();

        const container = document.getElementById("admin-citas");

        container.innerHTML = "";

        citas.forEach(cita=>{

            container.innerHTML += `

                <div class="card p-4 mb-3">

                    <h4>${cita.usuario_nombre}</h4>

                    <p>${cita.servicio_nombre}</p>

                    <p>${cita.fecha}</p>

                    <p>${cita.hora}</p>

                    <p>${cita.estado}</p>

                </div>

            `;
        });

    }catch(error){

        console.log(error);

    }
}

cargarAdminCitas();