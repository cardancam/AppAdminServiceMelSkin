const token = localStorage.getItem("token");

if(!token){

    window.location.href = "login.html";
}

const formAgenda = document.getElementById("agenda-form");

async function cargarServiciosAgenda(){

    try{

        const response = await fetch(`${API_URL}/servicios`);

        const servicios = await response.json();

        const select = document.getElementById("servicio");

        servicios.forEach(servicio=>{

            select.innerHTML += `
                <option value="${servicio.id}">
                    ${servicio.nombre}
                </option>
            `;
        });

    }catch(error){

        console.log(error);

    }
}

cargarServiciosAgenda();

if(formAgenda){

    formAgenda.addEventListener("submit", async(e)=>{

        e.preventDefault();

        const servicio_id = document.getElementById("servicio").value;

        const fecha = document.getElementById("fecha").value;

        const hora = document.getElementById("hora").value;

        const notas = document.getElementById("notas").value;

        try{

            const response = await fetch(`${API_URL}/citas`,{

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

            }else{

                alert(data.error);

            }

        }catch(error){

            console.log(error);

        }

    });
}