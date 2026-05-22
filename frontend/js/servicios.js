const API_URL = "http://localhost:3000/api";

async function cargarServicios() {

    try {

        document.getElementById("loader").classList.remove("d-none");

        let servicios = [];

        try {

            const response = await fetch(`${API_URL}/servicios`);
            servicios = await response.json();

        } catch {

            servicios = [

                {
                    nombre: "Limpieza Facial",
                    descripcion: "Tratamiento facial premium para hidratación profunda.",
                    precio: 120000,
                    duracion_minutos: 60,
                    imagen_url: "https://images.unsplash.com/photo-1515377905703-c4788e51af15"
                },

                {
                    nombre: "Manicure Spa",
                    descripcion: "Cuidado profesional para uñas y manos.",
                    precio: 80000,
                    duracion_minutos: 45,
                    imagen_url: "https://images.unsplash.com/photo-1604654894610-df63bc536371"
                },

                {
                    nombre: "Keratina",
                    descripcion: "Alisado y nutrición capilar profesional.",
                    precio: 250000,
                    duracion_minutos: 180,
                    imagen_url: "https://images.unsplash.com/photo-1522337660859-02fbefca4702"
                }

            ];

        }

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