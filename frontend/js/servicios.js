<<<<<<< Updated upstream
const API_URL = "http://localhost:3000/api";
=======
﻿const isHomePage = document.body.classList.contains('home-page');
const featuredLimit = isHomePage ? 3 : undefined;

const placeholderServices = [
    {
        nombre: 'Maquillaje Halloween',
        descripcion: 'Maquillaje creativo para Halloween',
        precio: 100000,
        duracion_minutos: 90,
        categoria: 'Maquillaje',
        imagen_url: './images/maquillaje-halloween.jpg'
    }
];

const formatPrice = (n) => {
    if (n === undefined || n === null || n === '') return '';
    const num = Number(n) || 0;
    return num.toLocaleString('es-CO');
};

const getDefaultPrice = (name) => {
    if (!name) return 100000;
    if (name.includes('boda')) return 150000;
    if (name.includes('quince') || name.includes('quincea') || name.includes('quinceañ')) return 130000;
    if (name.includes('hallow')) return 100000;
    if (name.includes('manicur') || name.includes('manicure')) return 70000;
    if (name.includes('pedic') || name.includes('pedicure')) return 80000;
    if (name.includes('limpieza')) return 90000;
    if (name.includes('tinte')) return 100000;
    if (name.includes('peinad') || name.includes('brushing')) return 80000;
    return 100000;
};

const getImageForName = (name) => {
    if (!name) return './images/maquillaje-profesional.jpg';
    if (name.includes('hallow')) return './images/maquillaje-halloween.jpg';
    if (name.includes('manicur') || name.includes('manicure')) return './images/Manicure.jpg';
    if (name.includes('pedic') || name.includes('pedicure')) return './images/pedicure.jpg';
    if (name.includes('limpieza')) return './images/limpieza facial.jpg';
    if (name.includes('depil')) return './images/depilado piernas.png';
    if (name.includes('tinte')) return './images/tinte completo.jpg';
    if (name.includes('peinad') || name.includes('brushing')) return './images/peinados.jpg';
    if (name.includes('masaj')) return './images/masaje-relajante.jpg';
    if (name.includes('maquill')) return './images/maquillaje-profesional.jpg';
    return './images/maquillaje-profesional.jpg';
};
>>>>>>> Stashed changes

async function cargarServicios() {
    try {
        document.getElementById('loader').classList.remove('d-none');

<<<<<<< Updated upstream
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
=======
        const response = await fetch(`${API_URL}/api/servicios`);
        if (!response.ok) {
            throw new Error('Error al cargar servicios');
        }

        let servicios = await response.json();

        // Deduplicate services by name (prefer entries that already have imagen_url or precio)
        const byNameMap = {};
        servicios.forEach(s => {
            const key = (s.nombre || '').toString().trim().toLowerCase();
            if (!key) return;
            if (!byNameMap[key]) {
                byNameMap[key] = s;
            } else {
                const cur = byNameMap[key];
                const preferNew = (!cur.imagen_url && s.imagen_url) || (!cur.precio && s.precio);
                if (preferNew) byNameMap[key] = s;
            }
        });
        servicios = Object.values(byNameMap);
>>>>>>> Stashed changes

        if (!servicios.some(s => (s.nombre || '').toLowerCase().includes('hallow'))) {
            servicios = servicios.concat(placeholderServices);
        }
        const container = document.getElementById('servicios-container');
        container.innerHTML = '';

        // On home page, prioritize showing three distinct makeup services: boda, quince, halloween
        let serviciosToRender = servicios;

        if (isHomePage) {
            const byName = (s, keywords) => {
                const n = (s.nombre || '').toLowerCase();
                return keywords.some(k => n.includes(k));
            };

            const pick = (keywords) => {
                return servicios.find(s => byName(s, keywords));
            };

            const wanted = [
                { keys: ['hallow', 'halloween'], title: 'Maquillaje Halloween', img: './images/maquillaje-halloween.jpg' },
                { keys: ['boda'], title: 'Maquillaje de boda', img: './images/maquillaje-profesional.jpg' },
                { keys: ['quince', 'quincea', 'quinceaños', 'quinceañera'], title: 'Maquillaje de quince', img: './images/maquillaje-profesional.jpg' }
            ];

            const placeholders = [
                ...placeholderServices,
                { nombre: 'Maquillaje de boda', descripcion: 'Maquillaje para novias', precio: 150000, duracion_minutos: 120, imagen_url: './images/maquillaje-profesional.jpg' },
                { nombre: 'Maquillaje de quince', descripcion: 'Maquillaje para quinceañeras', precio: 130000, duracion_minutos: 90, imagen_url: './images/maquillaje-profesional.jpg' }
            ];

            const featured = [];
            const usedIds = new Set();

            // try to find each desired type
            wanted.forEach(w => {
                const found = servicios.find(s => byName(s, w.keys));
                if (found && !usedIds.has(found.id)) {
                    featured.push(found);
                    usedIds.add(found.id);
                }
            });

            // Ensure Halloween is present as first featured (even if not in API)
            const hasHalloween = featured.some(f => (f.nombre||'').toLowerCase().includes('hallow'));
            if (!hasHalloween) {
                const phHalloween = placeholders.find(p => p.nombre.toLowerCase().includes('hallow'));
                if (phHalloween) {
                    featured.unshift(phHalloween);
                }
            }

            // if we still need more, take any other maquillage or any services not used
            if (featured.length < 3) {
                const others = servicios.filter(s => !usedIds.has(s.id));
                // prefer services that mention 'maquill'
                others.sort((a,b) => {
                    const an = (a.nombre||'').toLowerCase();
                    const bn = (b.nombre||'').toLowerCase();
                    const aScore = an.includes('maquill') ? 1 : 0;
                    const bScore = bn.includes('maquill') ? 1 : 0;
                    return bScore - aScore;
                });
                for (const s of others) {
                    if (featured.length >= 3) break;
                    featured.push(s);
                    usedIds.add(s.id);
                }
            }

            // If still less than 3, fill with placeholders
            let phIdx = 0;
            while (featured.length < 3 && phIdx < placeholders.length) {
                const placeholder = placeholders[phIdx];
                if (!featured.some(f => (f.nombre||'').toLowerCase() === placeholder.nombre.toLowerCase())) {
                    featured.push(placeholder);
                }
                phIdx++;
            }

            serviciosToRender = featured.slice(0,3);
        }
        // normalize image and price for all items to render
        serviciosToRender = serviciosToRender.map(s => {
            const name = (s.nombre || '').toLowerCase();
            const copy = Object.assign({}, s);
            if (!copy.precio) copy.precio = getDefaultPrice(name);
            if (!copy.imagen_url && !copy.imagen && !copy.imagenUrl) copy.imagen_url = getImageForName(name);
            return copy;
        });

        serviciosToRender.forEach((servicio, idx) => {
            const imgSrc = servicio.imagen_url;
            const isFeaturedCard = isHomePage && idx < 3;

            container.innerHTML += `
                <div class="col-md-4 mb-4">
                    <div class="card h-100 shadow-sm border-0 bg-dark text-white overflow-hidden ${isFeaturedCard ? 'featured-card' : ''}">
                        <img
                            src="${imgSrc}"
                            class="card-img-top"
                            style="height: 250px; object-fit: cover;"
                            alt="Imagen de ${servicio.nombre}"
                        >
                        <div class="card-body d-flex flex-column bg-black bg-opacity-75">
                            <h4 class="fw-bold text-white mb-2">${servicio.nombre}</h4>
                            <p class="text-light-50 mb-2">${servicio.descripcion || ''}</p>
                            <div class="mt-auto">
                                <h5 class="text-white mb-1">$ ${formatPrice(servicio.precio)}</h5>
                                <p class="small text-secondary mb-3">Duración: ${servicio.duracion_minutos || ''} min</p>
                                <a href="https://wa.me/3176009276?text=Hola%20MelSkin%2C%20me%20interesa%20el%20servicio%20${encodeURIComponent(servicio.nombre)}" target="_blank" class="btn btn-light w-100">Contáctame</a>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        document.getElementById('loader').classList.add('d-none');
    } catch (error) {
        console.error('Error cargando servicios:', error);
        document.getElementById('loader').classList.add('d-none');
    }
}

cargarServicios();
