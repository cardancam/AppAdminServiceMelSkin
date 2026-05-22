const token = localStorage.getItem("token");

if(!token){

    window.location.href = "login.html";
}

async function cargarCitas(){

    try{

        const response = await fetch(`${API_URL}/citas/mis-citas`,{

            headers:{
                Authorization:`Bearer ${token}`
            }

        });

        const citas = await response.json();

        const container = document.getElementById("citas-container");

        container.innerHTML = "";

        citas.forEach(cita=>{

            container.innerHTML += `

                <div class="card p-4 mb-3">

                    <h4>${cita.servicio_nombre}</h4>

                    <p>Fecha: ${cita.fecha}</p>

                    <p>Hora: ${cita.hora}</p>

                    <p>Estado: ${cita.estado}</p>

                </div>

            `;
        });

    }catch(error){

        console.log(error);

    }
}

cargarCitas();