const loginForm = document.getElementById("login-form");

if(loginForm){

    loginForm.addEventListener("submit", async(e)=>{

        e.preventDefault();

        const email = document.getElementById("email").value;

        const password = document.getElementById("password").value;

        if(!email || !password){

            alert("Completa todos los campos");

            return;
        }

        try{

            const response = await fetch(`${API_URL}/auth/login`,{

                method:"POST",

                headers:{
                    "Content-Type":"application/json"
                },

                body:JSON.stringify({
                    email,
                    password
                })

            });

            const data = await response.json();

            if(response.ok){

                localStorage.setItem("token", data.token);

                window.location.href = "agenda.html";

            }else{

                alert(data.error);

            }

        }catch(error){

            console.log(error);

        }

    });
}

const registroForm = document.getElementById("registro-form");

if(registroForm){

    registroForm.addEventListener("submit", async(e)=>{

        e.preventDefault();

        const nombre = document.getElementById("nombre").value;

        const apellido = document.getElementById("apellido").value;

        const email = document.getElementById("email").value;

        const telefono = document.getElementById("telefono").value;

        const password = document.getElementById("password").value;

        if(!nombre || !apellido || !email || !telefono || !password){

            alert("Completa todos los campos");

            return;
        }

        try{

            const response = await fetch(`${API_URL}/auth/register`,{

                method:"POST",

                headers:{
                    "Content-Type":"application/json"
                },

                body:JSON.stringify({
                    nombre,
                    apellido,
                    email,
                    telefono,
                    password
                })

            });

            const data = await response.json();

            if(response.ok){

                window.location.href = "login.html";

            }else{

                alert(data.error);

            }

        }catch(error){

            console.log(error);

        }

    });
}

function logout(){

    localStorage.removeItem("token");

    window.location.href = "login.html";
}