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

        const submitBtn = loginForm.querySelector('button[type="submit"], button');
        const origText = submitBtn ? submitBtn.innerText : null;
        if (submitBtn) { submitBtn.disabled = true; submitBtn.innerText = 'Enviando...'; }

        try{
            const response = await fetch(`${API_URL}/api/auth/login`,{
                method:"POST",
                headers:{ "Content-Type":"application/json" },
                body:JSON.stringify({ email, password })
            });

            let data = null;
            try { data = await response.json(); } catch (e) { data = null; }

            if(response.ok){
                localStorage.setItem("token", data && data.token ? data.token : '');
                window.location.href = "agenda.html";
            }else{
                const err = (data && data.error) ? data.error : `Error ${response.status} ${response.statusText}`;
                alert(err);
            }

        }catch(error){
            console.error(error);
            alert("Error de conexión con el servidor. Revisa que el backend esté en funcionamiento.");
        }finally{
            if (submitBtn) { submitBtn.disabled = false; submitBtn.innerText = origText; }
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

        const submitBtn = registroForm.querySelector('button[type="submit"], button');
        const origText = submitBtn ? submitBtn.innerText : null;
        if (submitBtn) { submitBtn.disabled = true; submitBtn.innerText = 'Enviando...'; }

        try{
            const response = await fetch(`${API_URL}/api/auth/register`,{
                method:"POST",
                headers:{ "Content-Type":"application/json" },
                body:JSON.stringify({ nombre, apellido, email, telefono, password })
            });

            let data = null;
            try { data = await response.json(); } catch (e) { data = null; }

            if(response.ok){
                window.location.href = "login.html";
            }else{
                const err = (data && data.error) ? data.error : `Error ${response.status} ${response.statusText}`;
                alert(err);
            }

        }catch(error){
            console.error(error);
            alert("Error de conexión con el servidor. Revisa que el backend esté en funcionamiento.");
        }finally{
            if (submitBtn) { submitBtn.disabled = false; submitBtn.innerText = origText; }
        }

    });
}

function logout(){

    localStorage.removeItem("token");

    window.location.href = "login.html";
}