// Configuración y funciones compartidas de Supabase.
const SUPABASE_URL = 'https://jqmmzufomzcsyzdskxze.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpxbW16dWZvbXpjc3l6ZHNreHplIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3NDE1NTgsImV4cCI6MjA4ODMxNzU1OH0.mAd28JHZmLZGLd4Z3r59SgtSdeEpMyZd_WJdrD381Vs';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Trae los negocios de Supabase y los mezcla con el directorio local.
async function getBusinesses(showAll = false) {
    let dynamicData = [];
    try {
        let query = supabaseClient.from('businesses').select('*');

        if (!showAll) {
            query = query.eq('is_visible', true);
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;
        if (data) {
            dynamicData = data.map(item => ({
                id: item.id,
                name: item.name,
                city: item.city,
                state: item.state || '',
                zip: item.zip || '',
                category: item.category || 'Varios',
                logo: item.logo_url || 'https://via.placeholder.com/150?text=Logo',
                menuUrl: item.website || '',
                website: item.website || '',
                btn_bg_color: item.btn_bg_color || '',
                btn_text_color: item.btn_text_color || '',
                address: item.address_detail || '',
                latitude: item.latitude,
                longitude: item.longitude,
                social_media: item.social_media || {},
                hours: item.hours || {},
                is_restaurant: item.is_restaurant,
                cuid: item.cuid,
                ruid: item.ruid,
                order_bg_color: item.order_bg_color,
                order_text_color: item.order_text_color,
                res_bg_color: item.res_bg_color,
                res_text_color: item.res_text_color,
                has_reservation: item.has_reservation,
                order_url: item.order_url,
                reservation_url: item.reservation_url,
                is_visible: item.is_visible,
                owner_id: item.owner_id
            }));
        }
    } catch (e) {
        console.error("Error fetching from Supabase businesses:", e);
    }

    // Los datos fijos de directory_data.js se suman como respaldo.
    const merged = [...dynamicData, ...directoryData];
    return showAll ? merged : merged.filter(b => b.is_visible !== false);
}

// Devuelve el usuario con sesión activa y su perfil.
async function getLoggedInUser() {
    const { data: { session }, error } = await supabaseClient.auth.getSession();

    if (error || !session) {
        return null;
    }

    // Perfil guardado en la tabla usuarios.
    const { data: profile, error: profileError } = await supabaseClient
        .from('usuarios')
        .select('*')
        .eq('id', session.user.id)
        .single();

    if (profileError) {
        console.warn("No se pudo obtener el perfil de public.usuarios:", profileError.message);
        // Si el perfil no existe pero hay sesión, se devuelven datos básicos del auth
        // para no romper la navegación.
        return {
            id: session.user.id,
            name: session.user.user_metadata?.full_name || session.user.email,
            role: 'Owner',
            is_temporary: true,
            is_missing_profile: true
        };
    }

    return profile;
}

// Escapa el HTML para evitar inyecciones.
function escapeHtml(unsafe) {
    if (!unsafe) return "";
    return unsafe.toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Cierra la sesión y manda al login.
async function logout() {
    await supabaseClient.auth.signOut();
    window.location.href = './login.html';
}

// Protege una página y exige el rol indicado.
async function checkAccess(roleRequired) {
    const user = await getLoggedInUser();
    if (!user) {
        window.location.href = './login.html';
        return null;
    }
    if (roleRequired && user.role !== roleRequired && user.role !== 'Admin') {
        window.location.href = './restaurantapp.html';
        return null;
    }
    return user;
}

// Dibuja el menú circular del usuario en el contenedor indicado.
async function renderUserMenu(containerId = 'authButtons') {
    const container = document.getElementById(containerId);
    if (!container) return;

    const user = await getLoggedInUser();

    if (!user) {
        container.innerHTML = `
            <div class="user-menu-wrapper">
                <button class="user-avatar-btn shadow-sm" style="background: rgba(0,0,0,0.05); color: var(--bs-body-color);" id="userMenuBtn">
                    <i class="bi bi-person"></i>
                </button>
                <div class="user-dropdown-menu" id="userDropdown">
                    <div class="user-info-header text-center">
                        <div class="fw-bold text-muted">Invitado</div>
                        <div class="small text-muted">No has iniciado sesión</div>
                    </div>
                    <a href="./login.html" class="user-dropdown-item">
                        <i class="bi bi-box-arrow-in-right"></i>Iniciar Sesión
                    </a>
                    <a href="./restaurantapp.html" class="user-dropdown-item">
                        <i class="bi bi-search"></i>Explorar Directorio
                    </a>
                </div>
            </div>
        `;
    } else {

        container.innerHTML = `
            <div class="user-menu-wrapper">
                <button class="user-avatar-btn shadow-sm" id="userMenuBtn">
                    <i class="bi bi-person-fill"></i>
                </button>
                <div class="user-dropdown-menu" id="userDropdown">
                    <div class="user-info-header text-center">
                        <div class="fw-bold text-primary">${user.name}</div>
                        <div class="small text-muted">${user.role}</div>
                    </div>
                    <a href="./admin.html" class="user-dropdown-item">
                        <i class="bi bi-grid-fill"></i>Mi Panel
                    </a>
                    <a href="./directorymap.html" class="user-dropdown-item">
                        <i class="bi bi-plus-circle"></i>Nuevo Negocio
                    </a>
                    ${user.role === 'Admin' ? `
                        <a href="./adminCustomer.html" class="user-dropdown-item">
                            <i class="bi bi-people-fill"></i>Clientes
                        </a>
                    ` : ''}
                    <hr class="my-2 opacity-10">
                    <a href="#" onclick="logout(); return false;" class="user-dropdown-item logout">
                        <i class="bi bi-box-arrow-right"></i>Cerrar Sesión
                    </a>
                </div>
            </div>
        `;
    }

    const btn = document.getElementById('userMenuBtn');
    const dropdown = document.getElementById('userDropdown');

    // El menú se abre al tocar el avatar y se cierra al tocar fuera.
    if (btn && dropdown) {
        btn.onclick = (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('show');
        };

        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target) && e.target !== btn) {
                dropdown.classList.remove('show');
            }
        });
    }
}

// Sube imágenes o videos a Cloudinary y devuelve la URL pública.
async function uploadToCloudinary(file) {
    const cloudName = "lhqfovx5";
    const uploadPreset = "Tragalero";
    // El endpoint auto acepta imágenes y videos con la misma URL.
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    try {
        const response = await fetch(url, {
            method: "POST",
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || "Error al subir a Cloudinary");
        }

        const data = await response.json();
        // Se devuelve también el tipo de recurso para distinguir imagen y video.
        return {
            url: data.secure_url,
            resource_type: data.resource_type
        };
    } catch (err) {
        console.error("Cloudinary upload error:", err);
        throw err;
    }
}
