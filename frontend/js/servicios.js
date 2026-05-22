async function cargarServicios() {

    try {

        document.getElementById("loader").classList.remove("d-none");

        const response = await fetch(`${API_URL}/servicios`);

        if (!response.ok) {
            throw new Error('Error al cargar servicios');
        }

        const servicios = await response.json();

        const container = document.getElementById("servicios-container");

        container.innerHTML = "";

        servicios.forEach(servicio => {

            container.innerHTML += `

                <div class="col-md-4 mb-4">

                    <div class="card h-100 shadow-sm border-0">

                        <img 
                            src="${servicio.imagen_url || 'https://via.placeholder.com/400'}"
                            class="card-img-top"
                            style="height: 250px; object-fit: cover;"
                        >

                        <div class="card-body d-flex flex-column">

                            <h4 class="fw-bold">
                                ${servicio.nombre}
                            </h4>

                            <p class="text-muted">
                                ${servicio.descripcion}
                            </p>

                            <h5 class="mt-2">
                                $ ${servicio.precio}
                            </h5>

                            <p class="small text-secondary">
                                Duración:
                                ${servicio.duracion_minutos} min
                            </p>

                            <a
                                href="agenda.html"
                                class="btn btn-dark mt-auto"
                            >
                                Reservar
                            </a>

                        </div>

                    </div>

                </div>

            `;

        });

        document.getElementById("loader").classList.add("d-none");

    } catch (error) {

        console.log(error);

    }

}

cargarServicios();