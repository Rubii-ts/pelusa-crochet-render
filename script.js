
const WA_NUMBER = '528311571477';

function getApiBase() {
    var host = window.location.hostname || '';
    if (host.includes('storage.googleapis.com')) {
        return 'https://pelusa-backend-4cagtlvhbq-uc.a.run.app';
    }
    return '';
}

function normalizarImagen(ruta) {
    if (!ruta) return 'Imagenes/amigurumi.png';
    if (ruta.startsWith('http://') || ruta.startsWith('https://')) return ruta;
    if (ruta.startsWith('/static/')) return ruta.replace(/^\/static\//, '');
    return ruta;
}

var CATEGORIAS_API = [];
var PRODUCTOS_API_CARGADOS = false;

const IMAGEN = {
    amigurumi: 'Imagenes/amigurumi.png',
    ropa: 'Imagenes/bebe.png',
    accesorios: 'Imagenes/bolsa.png',
    hogar: 'Imagenes/casa.png',
    flores: 'Imagenes/flores.png',
    bufanda: 'Imagenes/bufanda.png'
};
const PRODUCTOS = [
    { id: 'oso', cat: 'amigurumi', nombre: 'Amigurumis', desc: 'Tejidos a mano', precio: 200 },
    { id: 'osito', cat: 'amigurumi', nombre: 'Freddy Fazbear', desc: 'Tejido a mano, 18 cm', precio: 250, img: 'Imagenes/osofnaf.jpg' },
    { id: 'zorro', cat: 'amigurumi', nombre: 'Foxy the Pirate Fox', desc: 'Con detalles en rosa pastel', precio: 280, img: 'Imagenes/zorrofnaf.jpg' },
    { id: 'avenger', cat: 'amigurumi', nombre: 'Capitan America', desc: 'Con detalles en escudo y uniforme', precio: 250, img: 'Imagenes/capitanamerica.jpg' },
    { id: 'avenger', cat: 'amigurumi', nombre: 'Thor', desc: 'Con colores y diseño característico', precio: 220, img: 'Imagenes/thor.jpg' },
    { id: 'avenger', cat: 'amigurumi', nombre: 'Spiderman', desc: 'Muñeco de Spider-Man tejido a mano con estilo original', precio: 220, img: 'Imagenes/spiderman.jpg' },
    { id: 'serie', cat: 'amigurumi', nombre: 'Negan', desc: 'Amigurumi de Negan con detalles en su vestimenta y bate', precio: 230, img: 'Imagenes/negan.jpg' },
    { id: 'zombies', cat: 'amigurumi', nombre: 'Planta Carnivora', desc: 'Con diseño característico del juego', precio: 380, img: 'Imagenes/planta.jpg' },
    { id: 'juegos', cat: 'amigurumi', nombre: 'Lanzadardos', desc: 'Figura en crochet de Lanzadardos con colores y estilo original', precio: 120, img: 'Imagenes/dardos.jpg' },
    { id: 'pelicula', cat: 'amigurumi', nombre: 'Harry Potter', desc: 'Figuras tejidas de los cuatro personajes con estilo original', precio: 480, img: 'Imagenes/potter.jpg' },
    { id: 'anime', cat: 'amigurumi', nombre: 'Inosuke', desc: 'Llavero de Inosuke con detalles en su máscara y atuendo', precio: 80, img: 'Imagenes/inosuke.jpg' },
    { id: 'juegos', cat: 'amigurumi', nombre: 'Spike', desc: 'Figura en crochet de Spike pequeña con estilo original', precio: 100, img: 'Imagenes/spike.jpg' },
    { id: 'gorrito', cat: 'ropa', nombre: 'Ropa', desc: 'Prendas creativas, estilo unico', precio: 120 },
    { id: 'gorrito', cat: 'ropa', nombre: 'Sombrero Seleccionador Harry Potter', desc: 'Diseño caracteristico del Sombrero Seleccionador', precio: 200, img: 'Imagenes/sombrerohp.jpg' },
    { id: 'cardigan', cat: 'ropa', nombre: 'Cardigan', desc: 'Cárdigan sencillo amarillo tejido a mano', precio: 400, img: 'Imagenes/cardigan.jpg' },
    { id: 'top', cat: 'ropa', nombre: 'Top con moños', desc: 'Top con moñitos al centro y diseño delicado', precio: 200, img: 'Imagenes/moños.jpg' },
    { id: 'zapatitos', cat: 'ropa', nombre: 'Zapatitos Bebé', desc: 'Par de zapatitos tejidos, talla única', precio: 100, img: 'Imagenes/zapatitososo.jpg' },
    { id: 'traje', cat: 'ropa', nombre: 'Ropa bebé', desc: 'Talla única', precio: 350, img: 'Imagenes/trajeoso.jpg' },
    { id: 'bufanda', cat: 'accesorios', nombre: 'Bufandas', desc: 'Cálidas, varios colores disponibles', precio: 200, img: 'Imagenes/bufanda.png' },
    { id: 'bufanda', cat: 'accesorios', nombre: 'Bufanda Conejos', desc: 'Bufanda tejida con conejitos coloridos y diseño tierno', precio: 300, img: 'Imagenes/bufandaconejos.jpg' },
    { id: 'bufanda', cat: 'accesorios', nombre: 'Bufanda Flores', desc: 'Bufanda con detalles florales en los extremos', precio: 280, img: 'Imagenes/bufandaflores.jpg' },
    { id: 'bufanda', cat: 'accesorios', nombre: 'Bufanda Gryffindor', desc: 'Bufanda Gryffindor con colores brillantes', precio: 250, img: 'Imagenes/bufandahp.jpg' },
    { id: 'bolso', cat: 'accesorios', nombre: 'Bolsos', desc: 'Diseños creativos, varios colores', precio: 350 },
    { id: 'bolsa', cat: 'accesorios', nombre: 'Bolsa Medusas', desc: 'Bolsa tejida con colgante de medusa decorativo', precio: 290, img: 'Imagenes/bolsamedusa.jpg' },
    { id: 'bolsa', cat: 'accesorios', nombre: 'Bolsa Estrella', desc: 'Bolsa de crochet en forma de estrella con estilo único', precio: 230, img: 'Imagenes/bolsaestrella.jpg' },
    { id: 'bolsa', cat: 'accesorios', nombre: 'Bolsa Tulipanes', desc: 'Bolsa de tejida con colgante de tulipan', precio: 200, img: 'Imagenes/bolsatulipanes.png' },
    { id: 'bolsa', cat: 'accesorios', nombre: 'Bolsita Flores', desc: 'Mini bolsa amarilla tejida con flores', precio: 60, img: 'Imagenes/amarilla.jpg' },
    { id: 'bolsa', cat: 'accesorios', nombre: 'Bolsita Miffy', desc: 'Miffy en versión mini con estilo único', precio: 90, img: 'Imagenes/miffymonedero.jpg' },
    { id: 'cojin', cat: 'hogar', nombre: 'Decoraciones', desc: 'Tejidos decorativos, multiples estilos', precio: 280 },
    { id: 'cojin', cat: 'hogar', nombre: 'Cojin Miffy', desc: 'Almohada decorativa de Miffy con textura suave', precio: 300, img: 'Imagenes/miffy.jpg' },
    { id: 'colgante', cat: 'hogar', nombre: 'Colgante Peluches', desc: 'Colgante para peluches con diseño práctico y decorativo', precio: 270, img: 'Imagenes/colgante.jpg' },
    { id: 'colgante', cat: 'hogar', nombre: 'Llavero Fresa', desc: 'Hermoso llavero de fresa tejido con detalles', precio: 50, img: 'Imagenes/fresa.jpg' },
    { id: 'colgante', cat: 'hogar', nombre: 'Portalabial Hongo', desc: 'Accesorio tipo hongo para labial con estilo creativo', precio: 55, img: 'Imagenes/portalabial.jpg' },
    { id: 'colgante', cat: 'hogar', nombre: 'Organizador Pinzas', desc: 'Organizador colgante para pinzas con estilo sencillo', precio: 70, img: 'Imagenes/pinzas.jpg' },
    { id: 'colgante', cat: 'hogar', nombre: 'Cortina flores', desc: 'Cortina artesanal con flores tejidas y estilo natural', precio: 110, img: 'Imagenes/flor.jpg' },
    { id: 'rosas', cat: 'flores', nombre: 'Ramo de Rosas', desc: 'Flores tejidas, no se marchitan', precio: 220 },
    { id: 'girasol', cat: 'flores', nombre: 'Ramo Con Girasol', desc: 'Girasol con flores pequeñas', precio: 150, img: 'Imagenes/girasoles.jpg' },
    { id: 'flor', cat: 'flores', nombre: 'Ramos Pequeños', desc: 'Pequeños detalles', precio: 45, img: 'Imagenes/peq.jpg' },
    { id: 'tulipanes', cat: 'flores', nombre: 'Ramo Tulipanes', desc: 'Ramo con 3 tulipanes coloridos y detalles de corazon', precio: 160, img: 'Imagenes/ramotullipanes.jpg' },
    { id: 'flor', cat: 'flores', nombre: 'Ramo Grande', desc: 'Hermoso ramo variado y colorido', precio: 400, img: 'Imagenes/ramo.jpg' },
];

function imgProducto(p) {
    return normalizarImagen(p.img || p.imagen || IMAGEN[p.cat] || 'Imagenes/amigurumi.png');
}

async function cargarDatosDesdeAPI() {
    try {
        var base = getApiBase();
        var [rCat, rProd, rMe] = await Promise.all([
            fetch(base + '/api/categorias/', { credentials: 'include' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
            fetch(base + '/api/productos/', { credentials: 'include' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
            fetch(base + '/api/auth/me/', { credentials: 'include' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
        ]);

        if (rCat && rCat.ok && Array.isArray(rCat.categorias)) {
            CATEGORIAS_API = rCat.categorias;
        }

        if (rProd && rProd.ok && Array.isArray(rProd.productos)) {
            PRODUCTOS.length = 0;
            rProd.productos.forEach(function (p) {
                PRODUCTOS.push({
                    dbId: p.id,
                    id: p.codigo,
                    cat: p.categoria_slug || 'amigurumi',
                    categoria_id: p.categoria_id,
                    nombre: p.nombre,
                    desc: p.descripcion,
                    precio: Number(p.precio),
                    stock: p.stock,
                    destacado: p.destacado,
                    activo: p.activo,
                    img: normalizarImagen(p.imagen)
                });
            });
            PRODUCTOS_API_CARGADOS = true;
        }

        if (rMe && rMe.ok) {
            if (rMe.autenticado && rMe.usuario) {
                iniciarSesionLocal({
                    id: rMe.usuario.id,
                    username: rMe.usuario.username,
                    nombre: rMe.usuario.nombre_completo || rMe.usuario.username,
                    email: rMe.usuario.email,
                    rol: rMe.usuario.rol,
                    esEmpleado: true,
                    esAdmin: Boolean(rMe.usuario.es_administrador),
                    is_superuser: Boolean(rMe.usuario.is_superuser)
                });
            } else {
                var actual = getSesion();
                if (actual && actual.esEmpleado) {
                    cerrarSesionLocal();
                }
            }
        }
    } catch (e) {
        // Fallback silencioso a datos locales si se abre sin servidor
    }
}

function inyectarHeader() {
    const pagina = window.location.pathname.split('/').pop() || 'index.html';
    const links = [
        { href: 'index.html', label: 'Inicio' },
        { href: 'catalogo.html', label: 'Catálogo' },
        { href: 'pedidos.html', label: 'Pedidos' },
        { href: 'galeria.html', label: 'Galería' },
        { href: 'faq.html', label: 'FAQ' },
        { href: 'cuidados.html', label: 'Cuidados' }
    ];
    const items = links.map(function (l) {
        const activo = l.href === pagina ? ' class="activo-nav"' : '';
        return '<li><a href="' + l.href + '"' + activo + '>' + l.label + '</a></li>';
    }).join('');

    const html =
        '<header>' +
        '<div class="navegacion">' +
        '<div class="logo">' +
        '<img src="Imagenes/logo.jpeg" alt="Pelusa Crochet">' +
        '<span>Pelusa Crochet</span>' +
        '</div>' +
        '<ul class="menu">' + items + '</ul>' +
        '</div>' +
        '</header>';

    document.body.insertAdjacentHTML('afterbegin', html);
}

function inyectarFooter() {
    const html =
        '<footer>' +
        '<h3>Pelusa Crochet</h3>' +
        '<p>&copy; 2026 Pelusa Crochet. Todos los derechos reservados.</p>' +
        '</footer>';
    document.body.insertAdjacentHTML('beforeend', html);
}

function renderizarCatalogo() {
    const grid = document.getElementById('catalogoGrid');
    if (!grid) return;
    var sesion = getSesion();
    var esSuper = Boolean(sesion && sesion.esAdmin);
    var adminBar = document.getElementById('adminCatalogoBar');
    if (adminBar) adminBar.style.display = esSuper ? 'flex' : 'none';

    grid.innerHTML = PRODUCTOS.map(function (p, idx) {
        var botonesAdmin = (esSuper && p.dbId)
            ? '<div class="botones-admin-prod">' +
            '<button class="btn-accion btn-editar" onclick="abrirModalProductoCatalogo(' + p.dbId + ')">✏️ Editar</button>' +
            '<button class="btn-accion btn-eliminar" onclick="eliminarProductoCatalogo(' + p.dbId + ')">🗑️ Eliminar</button>' +
            '</div>'
            : '';
        return (
            '<div class="tarjeta-catalogo" data-cat="' + p.cat + '">' +
            '<div class="imagen-catalogo">' +
            '<img src="' + imgProducto(p) + '" alt="' + p.nombre + '">' +
            '</div>' +
            '<div class="info-catalogo">' +
            '<h3>' + p.nombre + '</h3>' +
            '<p>' + p.desc + '</p>' +
            '<div class="precio">$' + p.precio + '</div>' +
            '<div class="botones-producto">' +
            '<button class="boton-producto" onclick="window.location.href=\'pedidos.html?producto=' + encodeURIComponent(p.nombre) + '\'">Pedir</button>' +
            '<button class="boton-carrito" onclick="agregarAlCarrito(' + idx + ')">🛒 Carrito</button>' +
            '</div>' + botonesAdmin + '</div></div>'
        );
    }).join('');
}

function abrirModalProductoCatalogo(dbId) {
    var sesion = getSesion();
    if (!sesion || !sesion.esAdmin) return;
    var prod = dbId ? PRODUCTOS.find(function (x) { return x.dbId === dbId; }) : null;
    var modal = document.getElementById('modal-cat-crud');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-cat-crud';
        modal.className = 'modal-checkout';
        modal.onclick = function (e) { if (e.target === modal) modal.remove(); };
        document.body.appendChild(modal);
    }
    var catOpts = (CATEGORIAS_API.length ? CATEGORIAS_API : [
        { id: 1, nombre: 'Amigurumis' }, { id: 2, nombre: 'Ropa' }, { id: 3, nombre: 'Accesorios' },
        { id: 4, nombre: 'Hogar' }, { id: 5, nombre: 'Flores' }
    ]).map(function (c) {
        var sel = prod && prod.categoria_id === c.id ? ' selected' : '';
        return '<option value="' + c.id + '"' + sel + '>' + c.nombre + '</option>';
    }).join('');

    modal.innerHTML =
        '<div class="checkout-box modal-crud-box">' +
        '<button class="cerrar-modal" onclick="document.getElementById(\'modal-cat-crud\').remove()">✕</button>' +
        '<h2>' + (prod ? '✏️ Editar Producto' : '➕ Nuevo Producto') + '</h2>' +
        '<div id="cat-crud-err" class="alerta-login error" style="display:none"></div>' +
        '<form class="formulario-pedido" onsubmit="guardarProductoCatalogo(event, ' + (dbId || 'null') + ')">' +
        '<div class="grupo-campo"><label>Código único</label><input id="cc-codigo" required value="' + (prod ? prod.id : '') + '" placeholder="ej: amigurumi-gatito"></div>' +
        '<div class="grupo-campo"><label>Nombre</label><input id="cc-nombre" required value="' + (prod ? prod.nombre : '') + '"></div>' +
        '<div class="grupo-campo"><label>Categoría</label><select id="cc-cat">' + catOpts + '</select></div>' +
        '<div class="fila-dos">' +
        '<div class="grupo-campo"><label>Precio ($)</label><input id="cc-precio" type="number" step="0.01" min="0" required value="' + (prod ? prod.precio : 150) + '"></div>' +
        '<div class="grupo-campo"><label>Stock</label><input id="cc-stock" type="number" min="0" required value="' + (prod ? (prod.stock || 20) : 20) + '"></div>' +
        '</div>' +
        '<div class="grupo-campo"><label>Imagen</label><input id="cc-imagen" value="' + (prod ? ('/static/' + prod.img) : '/static/Imagenes/amigurumi.png') + '"></div>' +
        '<div class="grupo-campo"><label>Descripción</label><textarea id="cc-desc">' + (prod ? prod.desc : '') + '</textarea></div>' +
        '<div class="modal-crud-acciones">' +
        '<button type="button" class="boton-secundario" onclick="document.getElementById(\'modal-cat-crud\').remove()">Cancelar</button>' +
        '<button type="submit" class="boton">💾 Guardar en BD</button>' +
        '</div></form></div>';
    modal.style.display = 'flex';
}

async function guardarProductoCatalogo(e, dbId) {
    e.preventDefault();
    var payload = {
        codigo: document.getElementById('cc-codigo').value.trim(),
        nombre: document.getElementById('cc-nombre').value.trim(),
        categoria_id: parseInt(document.getElementById('cc-cat').value, 10),
        precio: document.getElementById('cc-precio').value,
        stock: parseInt(document.getElementById('cc-stock').value, 10) || 20,
        imagen: document.getElementById('cc-imagen').value.trim(),
        descripcion: document.getElementById('cc-desc').value.trim(),
        activo: true
    };
    var url = getApiBase() + (dbId ? '/api/productos/' + dbId + '/editar/' : '/api/productos/agregar/');
    var err = document.getElementById('cat-crud-err');
    err.style.display = 'none';
    try {
        var res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(payload)
        });
        var data = await res.json();
        if (!data.ok) { err.textContent = data.error || 'Error al guardar'; err.style.display = 'block'; return; }
        var modal = document.getElementById('modal-cat-crud');
        if (modal) modal.remove();
        await cargarDatosDesdeAPI();
        renderizarCatalogo();
    } catch (ex) {
        err.textContent = 'Error de conexión: ' + ex.message;
        err.style.display = 'block';
    }
}

async function eliminarProductoCatalogo(dbId) {
    if (!confirm('¿Eliminar este producto de la base de datos?')) return;
    try {
        var res = await fetch(getApiBase() + '/api/productos/' + dbId + '/eliminar/', {
            method: 'DELETE',
            credentials: 'include'
        });
        var data = await res.json();
        if (!data.ok) { alert(data.error || 'No se pudo eliminar'); return; }
        await cargarDatosDesdeAPI();
        renderizarCatalogo();
    } catch (ex) {
        alert('Error de conexión: ' + ex.message);
    }
}

function renderizarGaleria() {
    const grid = document.getElementById('galeriaGrid');
    if (!grid) return;
    const items = PRODUCTOS.slice(0, 9);
    grid.innerHTML = items.map(function (p) {
        return (
            '<div class="galeria-item" onclick="abrirModal(\'' + imgProducto(p) + '\',\'' +
            p.nombre + '\',\'' + p.desc + '\',' + (p.precio) + ')">' +
            '<div class="galeria-img">' +
            '<img src="' + imgProducto(p) + '" alt="' + p.nombre + '">' +
            '</div>' +
            '<div class="galeria-info">' +
            '<h4>' + p.nombre + '</h4>' +
            '<span>' + p.cat.charAt(0).toUpperCase() + p.cat.slice(1) + '</span>' +
            '</div></div>'
        );
    }).join('');
}

function renderizarDestacados() {
    const cont = document.getElementById('productosDestacados');
    if (!cont) return;
    var destacados = PRODUCTOS.filter(function (p) { return p.destacado; }).slice(0, 6);
    if (!destacados.length) {
        destacados = PRODUCTOS.slice(0, 6);
    }
    cont.innerHTML = destacados.filter(Boolean).map(function (p) {
        return (
            '<div class="tarjeta-producto">' +
            '<div class="imagen-producto"><img src="' + imgProducto(p) + '" alt="' + p.nombre + '"></div>' +
            '<div class="info-producto">' +
            '<h3>' + p.nombre + '</h3>' +
            '<p>' + p.desc + '</p>' +
            '<button class="boton-producto" onclick="verMas(\'' + p.cat + '\')">Ver más</button>' +
            '</div></div>'
        );
    }).join('');
}

function rellenarSelectProductos() {
    const select = document.getElementById('producto');
    if (!select) return;
    select.innerHTML = '<option value="">-- Selecciona un producto --</option>' +
        PRODUCTOS.map(function (p) {
            return '<option value="' + p.id + '" data-precio="' + p.precio + '">' + p.nombre + '</option>';
        }).join('') +
        '<option value="otro" data-precio="0">Otro (indicar en notas)</option>';
}

function filtrar(categoria, btn) {
    document.querySelectorAll('.filtro-btn').forEach(function (b) { b.classList.remove('activo'); });
    btn.classList.add('activo');
    document.querySelectorAll('.tarjeta-catalogo').forEach(function (t) {
        if (categoria === 'todos' || t.dataset.cat === categoria) {
            t.classList.remove('oculta');
        } else {
            t.classList.add('oculta');
        }
    });
}

function seleccionarColor(btn, nombre) {
    document.querySelectorAll('.color-btn').forEach(function (b) { b.classList.remove('seleccionado'); });
    btn.classList.add('seleccionado');
    document.getElementById('colorSeleccionado').textContent = 'Seleccionado: ' + nombre;
}

function actualizarPrecio() {
    const select = document.getElementById('producto');
    if (!select) return;
    const opt = select.options[select.selectedIndex];
    const precio = parseInt(opt.dataset.precio || 0);
    const cantidad = parseInt(document.getElementById('cantidad').value) || 1;
    const div = document.getElementById('precioEstimado');
    if (!div) return;
    div.textContent = precio === 0
        ? 'Precio estimado: se cotizará personalmente'
        : 'Precio estimado: $' + (precio * cantidad);
}

function enviarFormulario(e) {
    e.preventDefault();
    const form = e.target;
    const nombre = form.querySelector('input[type="text"]').value.trim();
    const email = form.querySelector('input[type="email"]').value.trim();
    const mensaje = form.querySelector('textarea').value.trim();
    const texto =
        '¡Hola Ana! Te escribo desde tu página web.\n\n' +
        'Nombre: ' + nombre + '\n' +
        'Email: ' + email + '\n\n' +
        'Mensaje:\n' + mensaje;
    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(texto), '_blank');
    form.reset();
    const aviso = document.getElementById('mensajeContacto');
    if (aviso) {
        aviso.style.display = 'block';
        setTimeout(function () { aviso.style.display = 'none'; }, 5000);
    }
}

async function enviarPedido(e) {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const email = (document.getElementById('email').value || '').trim();
    const producto = document.getElementById('producto');
    const optSel = producto.options[producto.selectedIndex];
    const prodNombre = optSel.text;
    const precioUnit = parseFloat(optSel.dataset.precio || 0);
    const talla = document.getElementById('talla');
    const tallaNombre = talla.options[talla.selectedIndex].text;
    const cantidad = parseInt(document.getElementById('cantidad').value, 10) || 1;
    const color = document.getElementById('colorSeleccionado').textContent;
    const notas = document.getElementById('notas').value.trim();
    const precio = document.getElementById('precioEstimado').textContent;

    // Guardar pedido en la base de datos Django
    try {
        await fetch(getApiBase() + '/api/pedidos/crear/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                nombre_contacto: nombre,
                telefono_contacto: telefono,
                email_contacto: email,
                metodo_pago: 'efectivo',
                total: precioUnit * cantidad,
                notas: 'Color: ' + color + ' | Talla: ' + tallaNombre + (notas ? ' | ' + notas : ''),
                items: [{
                    nombre_producto: prodNombre,
                    cantidad: cantidad,
                    precio_unitario: precioUnit
                }]
            })
        });
    } catch (ex) {
        // Continúa hacia WhatsApp si no hay backend activo
    }

    const texto =
        '¡Hola Ana! Quiero hacer un pedido desde tu página web.\n\n' +
        'Nombre: ' + nombre + '\n' +
        'WhatsApp: ' + telefono + '\n' +
        (email ? 'Email: ' + email + '\n' : '') +
        '\nProducto: ' + prodNombre + '\n' +
        'Color: ' + color + '\n' +
        'Talla: ' + tallaNombre + '\n' +
        'Cantidad: ' + cantidad + '\n' +
        '' + precio + '\n' +
        (notas ? '\nNotas:\n' + notas : '');
    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(texto), '_blank');
    e.target.reset();
    document.getElementById('colorSeleccionado').textContent = 'Ninguno seleccionado';
    document.getElementById('precioEstimado').textContent = 'Precio estimado: selecciona un producto';
    document.querySelectorAll('.color-btn').forEach(function (b) { b.classList.remove('seleccionado'); });
    rellenarSelectProductos();
    const conf = document.getElementById('confirmacion');
    if (conf) {
        conf.style.display = 'block';
        window.scrollTo({ top: conf.offsetTop - 20, behavior: 'smooth' });
    }
}

let likesActuales = 0;

function abrirModal(img, titulo, desc, precio) {
    document.getElementById('modalImg').src = img;
    document.getElementById('modalImg').alt = titulo;
    document.getElementById('modalTitulo').textContent = titulo;
    document.getElementById('modalDesc').textContent = desc;
    document.getElementById('modalPrecio').textContent = precio > 0 ? 'Desde $' + precio : '';
    likesActuales = Math.floor(Math.random() * 40) + 10;
    document.getElementById('likeCount').textContent = likesActuales;
    document.getElementById('modal').classList.add('activo');
}

function cerrarModal() { document.getElementById('modal').classList.remove('activo'); }
function cerrarModalFondo(e) { if (e.target.id === 'modal') cerrarModal(); }
function darLike() { likesActuales++; document.getElementById('likeCount').textContent = likesActuales; }

function togglePregunta(el) { el.classList.toggle('abierta'); }

function cambiarTab(id, btn) {
    document.querySelectorAll('.tab-contenido').forEach(function (t) { t.classList.remove('activo'); });
    document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('activo'); });
    document.getElementById('tab-' + id).classList.add('activo');
    btn.classList.add('activo');
}

function verMas(categoria) {
    window.location.href = 'catalogo.html?cat=' + categoria;
}


function getUsuarios() { return JSON.parse(localStorage.getItem('pelusa_usuarios') || '[]'); }
function guardarUsuarios(lista) { localStorage.setItem('pelusa_usuarios', JSON.stringify(lista)); }
function getSesion() { return JSON.parse(localStorage.getItem('pelusa_sesion') || 'null'); }
function iniciarSesionLocal(usuario) { localStorage.setItem('pelusa_sesion', JSON.stringify(usuario)); }
function cerrarSesionLocal() { localStorage.removeItem('pelusa_sesion'); }

var ANA_ADMIN = { nombre: 'Ana', email: 'ana@pelusacrochet.com', pass: 'pelusa2026', id: 'admin', esAdmin: true };

function mostrarTab(cual, btn) {
    document.getElementById('tab-ingresar').style.display = 'none';
    document.getElementById('tab-registro').style.display = 'none';
    document.getElementById('tab-' + cual).style.display = 'block';
    document.querySelectorAll('.tab-login').forEach(function (b) { b.classList.remove('activo'); });
    btn.classList.add('activo');
}

function togglePass(id, btn) {
    var input = document.getElementById(id);
    if (input.type === 'password') { input.type = 'text'; btn.textContent = '🙈'; }
    else { input.type = 'password'; btn.textContent = '👁'; }
}

async function iniciarSesion() {
    var identificador = document.getElementById('login-email').value.trim();
    var pass = document.getElementById('login-pass').value;
    var err = document.getElementById('error-login');
    var ok = document.getElementById('exito-login');
    err.style.display = 'none'; ok.style.display = 'none';
    if (!identificador || !pass) { err.textContent = 'Por favor llena todos los campos.'; err.style.display = 'block'; return; }

    try {
        var res = await fetch(getApiBase() + '/api/auth/login/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ identificador: identificador, password: pass })
        });
        var data = await res.json();
        if (!data.ok) {
            err.textContent = data.error || 'Usuario/correo o contraseña incorrectos.';
            err.style.display = 'block';
            return;
        }
        var u = data.usuario;
        var sesionObj = {
            id: u.id,
            username: u.username || '',
            nombre: u.nombre_completo || u.nombre || u.username,
            email: u.email || '',
            rol: u.rol || data.tipo,
            esEmpleado: data.tipo === 'empleado',
            esAdmin: Boolean(u.es_administrador || u.is_superuser),
            is_superuser: Boolean(u.is_superuser)
        };
        iniciarSesionLocal(sesionObj);
        ok.textContent = '¡Bienvenid@, ' + sesionObj.nombre + '! Redirigiendo...';
        ok.style.display = 'block';
        setTimeout(function () {
            if (sesionObj.esEmpleado) { window.location.href = 'panel.html'; }
            else { window.location.href = 'index.html'; }
        }, 800);
    } catch (ex) {
        err.textContent = 'No se pudo conectar con el servidor Django. Verifica que esté encendido.';
        err.style.display = 'block';
    }
}

async function registrarse() {
    var nombre = document.getElementById('reg-nombre').value.trim();
    var email = document.getElementById('reg-email').value.trim();
    var telEl = document.getElementById('reg-telefono');
    var dirEl = document.getElementById('reg-direccion');
    var pass = document.getElementById('reg-pass').value;
    var pass2 = document.getElementById('reg-pass2').value;
    var err = document.getElementById('error-registro');
    var ok = document.getElementById('exito-registro');
    err.style.display = 'none'; ok.style.display = 'none';
    if (!nombre || !email || !pass || !pass2) { err.textContent = 'Por favor llena todos los campos.'; err.style.display = 'block'; return; }
    if (pass.length < 6) { err.textContent = 'La contraseña debe tener al menos 6 caracteres.'; err.style.display = 'block'; return; }
    if (pass !== pass2) { err.textContent = 'Las contraseñas no coinciden.'; err.style.display = 'block'; return; }

    try {
        var res = await fetch(getApiBase() + '/api/clientes/registrar/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                nombre: nombre,
                email: email,
                telefono: telEl ? telEl.value.trim() : '',
                direccion: dirEl ? dirEl.value.trim() : '',
                password: pass
            })
        });
        var data = await res.json();
        if (!data.ok) { err.textContent = data.error || 'No se pudo registrar.'; err.style.display = 'block'; return; }
        iniciarSesionLocal({ id: data.cliente.id, nombre: nombre, email: email, rol: 'cliente', esEmpleado: false, esAdmin: false });
        ok.textContent = '¡Cuenta creada en la BD! Bienvenid@, ' + nombre + '. Redirigiendo...';
        ok.style.display = 'block';
        setTimeout(function () { window.location.href = 'index.html'; }, 1000);
    } catch (ex) {
        err.textContent = 'Error de conexión con el servidor Django.';
        err.style.display = 'block';
    }
}

function agregarBotonUsuario() {
    var nav = document.querySelector('.navegacion');
    if (!nav) return;
    var prev = document.getElementById('nav-usuario-acciones');
    if (prev) prev.remove();

    var sesion = getSesion();
    var btnDiv = document.createElement('div');
    btnDiv.id = 'nav-usuario-acciones';
    btnDiv.style.display = 'flex';
    btnDiv.style.alignItems = 'center';
    btnDiv.style.gap = '10px';
    btnDiv.style.flexWrap = 'wrap';
    if (sesion) {
        if (sesion.esEmpleado || sesion.esAdmin) {
            var etiqueta = sesion.esAdmin ? '⭐ Superusuario' : '👤 Empleado';
            btnDiv.innerHTML =
                '<span style="font-size:13px;color:#5b3b2e;">Hola, <b>' + sesion.nombre.split(' ')[0] + '</b> (' + etiqueta + ')</span>' +
                '<button class="btn-usuario" style="background:#5b3b2e;color:#fff;border-color:#5b3b2e" onclick="window.location.href=\'panel.html\'">📊 Panel Empleados</button>' +
                '<button class="btn-usuario" onclick="cerrarSesionHeader()">Salir</button>';
        } else {
            btnDiv.innerHTML =
                '<span style="font-size:13px;color:#5b3b2e;">Hola, <b>' + sesion.nombre.split(' ')[0] + '</b></span>' +
                '<button class="btn-usuario" onclick="cerrarSesionHeader()">Salir</button>';
        }
    } else {
        btnDiv.innerHTML =
            '<button class="btn-usuario" onclick="window.location.href=\'login.html\'">🔐 Iniciar sesión</button>';
    }
    nav.appendChild(btnDiv);
}

async function cerrarSesionHeader() {
    try {
        await fetch(getApiBase() + '/api/auth/logout/', { method: 'POST', credentials: 'include' });
    } catch (e) { }
    cerrarSesionLocal();
    if (window.location.pathname.endsWith('panel.html')) {
        window.location.href = 'login.html';
    } else {
        location.reload();
    }
}


function getCarrito() { return JSON.parse(localStorage.getItem('pelusa_carrito') || '[]'); }
function guardarCarrito(c) { localStorage.setItem('pelusa_carrito', JSON.stringify(c)); }

function agregarAlCarrito(idx) {
    var carrito = getCarrito();
    var p = PRODUCTOS[idx];
    var existente = carrito.find(function (i) { return i.nombre === p.nombre; });
    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({ nombre: p.nombre, precio: p.precio, img: imgProducto(p), cantidad: 1, cat: p.cat });
    }
    guardarCarrito(carrito);
    mostrarToastCarrito(p.nombre);
    actualizarBadgeCarrito();
}

function mostrarToastCarrito(nombre) {
    var toast = document.getElementById('toast-carrito');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-carrito';
        toast.className = 'toast-carrito';
        document.body.appendChild(toast);
    }
    toast.textContent = '✓ ' + nombre + ' agregado al carrito';
    toast.classList.add('visible');
    setTimeout(function () { toast.classList.remove('visible'); }, 3000);
}

function actualizarBadgeCarrito() {
    var count = getCarrito().reduce(function (s, i) { return s + i.cantidad; }, 0);
    var badge = document.querySelector('.carrito-badge');
    var btn = document.querySelector('.btn-carrito-header');
    if (btn) {
        btn.innerHTML = '🛒' + (count > 0 ? '<span class="carrito-badge">' + count + '</span>' : '');
    }
}

function renderizarCarrito() {
    var lista = document.getElementById('lista-carrito');
    var vacio = document.getElementById('carrito-vacio');
    var contenido = document.getElementById('carrito-contenido');
    if (!lista) return;
    var carrito = getCarrito();
    if (!carrito.length) {
        if (vacio) vacio.style.display = 'block';
        if (contenido) contenido.style.display = 'none';
        return;
    }
    if (vacio) vacio.style.display = 'none';
    if (contenido) contenido.style.display = 'block';

    lista.innerHTML = carrito.map(function (item, idx) {
        return (
            '<div class="item-carrito">' +
            '<img src="' + item.img + '" alt="' + item.nombre + '" class="item-carrito-img">' +
            '<div class="item-carrito-info">' +
            '<h4>' + item.nombre + '</h4>' +
            '<p>$' + item.precio + ' c/u</p>' +
            '</div>' +
            '<div class="item-carrito-controles">' +
            '<button onclick="cambiarCantidad(' + idx + ',-1)">−</button>' +
            '<span>' + item.cantidad + '</span>' +
            '<button onclick="cambiarCantidad(' + idx + ',1)">+</button>' +
            '</div>' +
            '<div class="item-carrito-subtotal">$' + (item.precio * item.cantidad) + '</div>' +
            '<button class="btn-eliminar-carrito" onclick="eliminarItem(' + idx + ')">✕</button>' +
            '</div>'
        );
    }).join('');

    var total = carrito.reduce(function (s, i) { return s + (i.precio * i.cantidad); }, 0);
    var sub = document.getElementById('resumen-subtotal');
    var tot = document.getElementById('resumen-total');
    if (sub) sub.textContent = '$' + total;
    if (tot) tot.textContent = '$' + total;
}

function cambiarCantidad(idx, delta) {
    var carrito = getCarrito();
    carrito[idx].cantidad += delta;
    if (carrito[idx].cantidad < 1) carrito.splice(idx, 1);
    guardarCarrito(carrito);
    renderizarCarrito();
}

function eliminarItem(idx) {
    var carrito = getCarrito();
    carrito.splice(idx, 1);
    guardarCarrito(carrito);
    renderizarCarrito();
}

var metodoPagoSeleccionado = '';
var comprobanteArchivo = null;

function abrirCheckout() {
    var sesion = getSesion();
    if (sesion) {
        var info = document.getElementById('datos-prefill-info');
        if (info) {
            info.textContent = '✓ Datos prellenados con tu cuenta';
            info.style.display = 'block';
        }
        var nom = document.getElementById('ck-nombre');
        var em = document.getElementById('ck-email');
        if (nom) nom.value = sesion.nombre;
        if (em) em.value = sesion.email;
    }
    document.getElementById('modal-checkout').style.display = 'flex';
    irPaso('datos');
}

function cerrarCheckout() { document.getElementById('modal-checkout').style.display = 'none'; }
function cerrarCheckoutFondo(e) { if (e.target.id === 'modal-checkout') cerrarCheckout(); }

function irPaso(paso) {
    ['datos', 'metodo', 'comprobante', 'confirmacion'].forEach(function (p) {
        var el = document.getElementById('paso-' + p);
        if (el) el.style.display = 'none';
    });
    var target = document.getElementById('paso-' + paso);
    if (target) target.style.display = 'block';

    if (paso === 'metodo') {
        var err = document.getElementById('ck-nombre') && !document.getElementById('ck-nombre').value.trim();
        var errTel = document.getElementById('ck-telefono') && !document.getElementById('ck-telefono').value.trim();
        if (err || errTel) {
            var errEl = document.getElementById('error-ck-datos');
            if (errEl) { errEl.textContent = 'Por favor llena nombre y teléfono.'; errEl.style.display = 'block'; }
            irPaso('datos');
            return;
        }
    }

    if (paso === 'comprobante') {
        if (!metodoPagoSeleccionado) {
            var errM = document.getElementById('error-ck-metodo');
            if (errM) { errM.textContent = 'Por favor selecciona un método de pago.'; errM.style.display = 'block'; }
            irPaso('metodo');
            return;
        }
        llenarZonaComprobante();
    }
}

function seleccionarMetodo(metodo) {
    metodoPagoSeleccionado = metodo;
    document.querySelectorAll('.metodo-card').forEach(function (c) { c.classList.remove('seleccionado'); });
    var card = document.getElementById('metodo-' + metodo);
    if (card) card.classList.add('seleccionado');
    var infoTrans = document.getElementById('info-transferencia');
    var total = getCarrito().reduce(function (s, i) { return s + (i.precio * i.cantidad); }, 0);
    if (metodo === 'transferencia') {
        if (infoTrans) {
            infoTrans.style.display = 'block';
            var montoEl = document.getElementById('monto-transferencia');
            if (montoEl) montoEl.textContent = '$' + total;
        }
    } else {
        if (infoTrans) infoTrans.style.display = 'none';
    }
    var errM = document.getElementById('error-ck-metodo');
    if (errM) errM.style.display = 'none';
}

function llenarZonaComprobante() {
    var zona = document.getElementById('zona-comprobante');
    var subtitulo = document.getElementById('subtitulo-comprobante');
    if (!zona) return;
    if (metodoPagoSeleccionado === 'transferencia') {
        subtitulo.textContent = 'Sube tu comprobante de transferencia para confirmar tu pedido';
        zona.innerHTML =
            '<div class="zona-upload" id="zona-upload" onclick="document.getElementById(\'input-comprobante\').click()">' +
            '<div class="upload-icon">📎</div>' +
            '<p>Toca aquí para subir tu comprobante</p>' +
            '<p style="font-size:12px;color:#aaa">Imagen o PDF (máx. 5MB)</p>' +
            '<input type="file" id="input-comprobante" accept="image/*,.pdf" style="display:none" onchange="previewComprobante(this)">' +
            '</div>' +
            '<div id="preview-comprobante" style="display:none;margin-top:15px;text-align:center">' +
            '<img id="preview-img" style="max-width:100%;max-height:200px;border-radius:8px;border:2px solid #d38b5d" src="" alt="Comprobante">' +
            '<p id="preview-nombre" style="margin-top:8px;font-size:13px;color:#5b3b2e"></p>' +
            '<button onclick="limpiarComprobante()" style="margin-top:8px;background:none;border:1px solid #ccc;border-radius:5px;padding:4px 10px;cursor:pointer;font-size:12px">Cambiar archivo</button>' +
            '</div>';
    } else if (metodoPagoSeleccionado === 'tarjeta') {
        subtitulo.textContent = 'Ingresa los datos de tu tarjeta para completar el pago';
        zona.innerHTML =
            '<div class="confirmacion-efectivo">' +
            '<div style="font-size:48px">💳</div>' +
            '<h4>Pago con tarjeta</h4>' +
            '<p>Ana te enviará un link de cobro por WhatsApp para que completes tu pago de forma segura con tu tarjeta de crédito o débito.</p>' +
            '</div>';
        comprobanteArchivo = null;
    } else {
        subtitulo.textContent = 'Pagarás en efectivo al recibir tu pedido. ¡Sin pasos adicionales!';
        zona.innerHTML =
            '<div class="confirmacion-efectivo">' +
            '<div style="font-size:48px">💵</div>' +
            '<h4>Pago en efectivo</h4>' +
            '<p>Ana coordinará contigo por WhatsApp el lugar y hora de entrega, y recibirás tu pago al momento.</p>' +
            '</div>';
        comprobanteArchivo = null;
    }
}

function previewComprobante(input) {
    var file = input.files[0];
    if (!file) return;
    comprobanteArchivo = file;
    var prev = document.getElementById('preview-comprobante');
    var img = document.getElementById('preview-img');
    var nom = document.getElementById('preview-nombre');
    var zona = document.getElementById('zona-upload');
    nom.textContent = file.name;
    if (file.type.startsWith('image/')) {
        var reader = new FileReader();
        reader.onload = function (e) {
            img.src = e.target.result;
            img.style.display = 'block';
        };
        reader.readAsDataURL(file);
    } else {
        img.style.display = 'none';
        nom.textContent = '📄 ' + file.name + ' (PDF)';
    }
    if (zona) zona.style.display = 'none';
    if (prev) prev.style.display = 'block';
    var errEl = document.getElementById('error-ck-comprobante');
    if (errEl) errEl.style.display = 'none';
}

function limpiarComprobante() {
    comprobanteArchivo = null;
    var zona = document.getElementById('zona-upload');
    var prev = document.getElementById('preview-comprobante');
    if (zona) zona.style.display = 'block';
    if (prev) prev.style.display = 'none';
}

function confirmarPedido() {
    if (metodoPagoSeleccionado === 'transferencia' && !comprobanteArchivo) {
        var errEl = document.getElementById('error-ck-comprobante');
        if (errEl) { errEl.textContent = 'Por favor sube tu comprobante de pago.'; errEl.style.display = 'block'; }
        return;
    }
    var nombre = document.getElementById('ck-nombre').value.trim();
    var telefono = document.getElementById('ck-telefono').value.trim();
    var carrito = getCarrito();
    var total = carrito.reduce(function (s, i) { return s + (i.precio * i.cantidad); }, 0);

    var pedidos = JSON.parse(localStorage.getItem('pelusa_pedidos') || '[]');
    var pedido = {
        id: Date.now(),
        nombre: nombre,
        telefono: telefono,
        email: document.getElementById('ck-email').value.trim(),
        notas: document.getElementById('ck-notas').value.trim(),
        metodo: metodoPagoSeleccionado,
        items: carrito,
        total: total,
        fecha: new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }),
        estado: 'pendiente',
        comprobanteNombre: comprobanteArchivo ? comprobanteArchivo.name : null
    };
    pedidos.push(pedido);
    localStorage.setItem('pelusa_pedidos', JSON.stringify(pedidos));

    var resumen = document.getElementById('resumen-pedido-final');
    if (resumen) {
        resumen.innerHTML =
            '<div class="resumen-final-fila"><span>Cliente:</span><b>' + nombre + '</b></div>' +
            '<div class="resumen-final-fila"><span>Total:</span><b>$' + total + '</b></div>' +
            '<div class="resumen-final-fila"><span>Pago:</span><b>' + (metodoPagoSeleccionado === 'transferencia' ? '🏦 Transferencia' : metodoPagoSeleccionado === 'tarjeta' ? '💳 Tarjeta' : '💵 Efectivo') + '</b></div>' +
            (comprobanteArchivo ? '<div class="resumen-final-fila"><span>Comprobante:</span><b>✓ Enviado</b></div>' : '') +
            '<div class="resumen-final-fila"><span>Productos:</span><b>' + carrito.length + ' artículo(s)</b></div>';
    }

    guardarCarrito([]);
    irPaso('confirmacion');
}

var _pedidoParaWA = null;
function irWhatsappPedido() {
    var pedidos = JSON.parse(localStorage.getItem('pelusa_pedidos') || '[]');
    var pedido = pedidos[pedidos.length - 1];
    if (!pedido) return;
    var lista = pedido.items.map(function (i) { return '• ' + i.nombre + ' x' + i.cantidad + ' — $' + (i.precio * i.cantidad); }).join('\n');
    var texto =
        '¡Hola Ana! Hice un pedido desde tu página web 🧶\n\n' +
        'Nombre: ' + pedido.nombre + '\n' +
        'WhatsApp: ' + pedido.telefono + '\n' +
        '\nProductos:\n' + lista + '\n\n' +
        'Total: $' + pedido.total + '\n' +
        'Método de pago: ' + (pedido.metodo === 'transferencia' ? 'Transferencia bancaria' : pedido.metodo === 'tarjeta' ? 'Tarjeta de crédito/débito' : 'Efectivo') + '\n' +
        (pedido.comprobanteNombre ? '(Comprobante: ' + pedido.comprobanteNombre + ')\n' : '') +
        (pedido.notas ? '\nNotas: ' + pedido.notas : '');
    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(texto), '_blank');
}

function terminarCompra() {
    cerrarCheckout();
    window.location.href = 'index.html';
}


var chatAbierto = false;
var mensajesChat = [];
var _chatPollingInterval = null;

function inyectarChat() {
    var chatHTML =
        '<div id="chat-ana-burbuja" class="chat-burbuja" onclick="abrirChat()" title="Chatear con Ana">' +
        '<img src="Imagenes/ana.jpeg" alt="Ana" class="chat-ana-avatar-mini">' +
        '<span class="chat-burbuja-label">Chat con Ana</span>' +
        '</div>' +

        '<div id="chat-panel" class="chat-panel" style="display:none">' +
        '<div class="chat-header">' +
        '<div class="chat-header-info">' +
        '<img src="Imagenes/ana.jpeg" alt="Ana" class="chat-ana-avatar">' +
        '<div>' +
        '<div class="chat-ana-nombre">Ana · Pelusa Crochet</div>' +
        '<div class="chat-ana-estado">🟢 En línea · responde en breve</div>' +
        '</div>' +
        '</div>' +
        '<button class="chat-cerrar" onclick="cerrarChat()">✕</button>' +
        '</div>' +
        '<div class="chat-mensajes" id="chat-mensajes"></div>' +
        '<div class="chat-input-area">' +
        '<input type="text" id="chat-input" class="chat-input" placeholder="Escribe tu mensaje..." onkeydown="if(event.key===\'Enter\')enviarMensajeChat()">' +
        '<button class="chat-enviar" onclick="enviarMensajeChat()">➤</button>' +
        '</div>' +
        '</div>';
    var _sesCh = getSesion();
    if (_sesCh && _sesCh.esAdmin) return;

    document.body.insertAdjacentHTML('beforeend', chatHTML);

    setTimeout(function () {
        var ses = getSesion();
        if (ses) {
            var convs = JSON.parse(localStorage.getItem('pelusa_mensajes_chat') || '[]');
            var previo = convs.find(function (c) { return c.email === ses.email; });
            if (previo && previo.mensajes.length > 0) {
                mensajesChat = previo.mensajes.slice();
                mensajesChat.forEach(function (m) {
                    agregarMensajeChat(m.role === 'assistant' ? 'ana' : 'usuario', m.content, m.porAna);
                });
                return;
            }
        }
        agregarMensajeChat('ana', '¡Hola! 🌸 Soy Ana, bienvenida a Pelusa Crochet. ¿En qué te puedo ayudar hoy? Puedo contarte sobre mis productos, precios, cómo hacer un pedido... ¡lo que necesites! 🧶', true);
    }, 500);

    _chatPollingInterval = setInterval(function () {
        var ses = getSesion();
        if (!ses || ses.esAdmin) return;
        var convs = JSON.parse(localStorage.getItem('pelusa_mensajes_chat') || '[]');
        var conv = convs.find(function (c) { return c.email === ses.email; });
        if (!conv) return;
        if (conv.mensajes.length > mensajesChat.length) {
            var nuevos = conv.mensajes.slice(mensajesChat.length);
            nuevos.forEach(function (m) {
                mensajesChat.push(m);
                if (m.role === 'assistant') {
                    var avisos = document.querySelectorAll('.chat-aviso-espera');
                    avisos.forEach(function (a) { a.remove(); });
                }
                agregarMensajeChat(m.role === 'assistant' ? 'ana' : 'usuario', m.content, m.porAna);
            });
        }
    }, 5000);
}

function abrirChat() {
    var panel = document.getElementById('chat-panel');
    var burbuja = document.getElementById('chat-ana-burbuja');
    if (panel) { panel.style.display = 'flex'; chatAbierto = true; }
    if (burbuja) burbuja.style.display = 'none';
    setTimeout(function () {
        var msgs = document.getElementById('chat-mensajes');
        if (msgs) msgs.scrollTop = msgs.scrollHeight;
    }, 100);
}

function cerrarChat() {
    var panel = document.getElementById('chat-panel');
    var burbuja = document.getElementById('chat-ana-burbuja');
    if (panel) { panel.style.display = 'none'; chatAbierto = false; }
    if (burbuja) burbuja.style.display = 'flex';
}

function agregarMensajeChat(quien, texto, porAna) {
    var cont = document.getElementById('chat-mensajes');
    if (!cont) return;
    var div = document.createElement('div');
    div.className = 'chat-msg chat-msg-' + quien;
    div.innerHTML = '<div class="chat-burbuja-msg">' + texto + '</div>';
    cont.appendChild(div);
    cont.scrollTop = cont.scrollHeight;
}

function agregarTyping() {
    var cont = document.getElementById('chat-mensajes');
    if (!cont) return;
    var div = document.createElement('div');
    div.className = 'chat-msg chat-msg-ana';
    div.id = 'chat-typing';
    div.innerHTML = '<div class="chat-burbuja-msg chat-typing-dots"><span></span><span></span><span></span></div>';
    cont.appendChild(div);
    cont.scrollTop = cont.scrollHeight;
}

function quitarTyping() {
    var el = document.getElementById('chat-typing');
    if (el) el.remove();
}

function enviarMensajeChat() {
    var input = document.getElementById('chat-input');
    if (!input) return;
    var texto = input.value.trim();
    if (!texto) return;
    input.value = '';

    agregarMensajeChat('usuario', texto, false);
    mensajesChat.push({ role: 'user', content: texto });
    guardarConvUsuario();

    var cont = document.getElementById('chat-mensajes');
    if (cont && !cont.querySelector('.chat-aviso-espera')) {
        var aviso = document.createElement('div');
        aviso.className = 'chat-aviso-espera';
        aviso.style.cssText = 'text-align:center;font-size:11px;color:#d38b5d;margin:6px 0;padding:4px 10px;background:#fff3e8;border-radius:10px;display:inline-block;align-self:center';
        aviso.textContent = '🌸 Ana te responderá en breve';
        cont.appendChild(aviso);
        cont.scrollTop = cont.scrollHeight;
    }
}

function guardarConvUsuario() {
    var ses = getSesion();
    if (!ses || ses.esAdmin) return;
    var convs = JSON.parse(localStorage.getItem('pelusa_mensajes_chat') || '[]');
    var idx = convs.findIndex(function (c) { return c.email === ses.email; });
    var conv = { nombre: ses.nombre, email: ses.email, fecha: new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }), mensajes: mensajesChat.slice() };
    if (idx >= 0) { convs[idx] = conv; } else { convs.push(conv); }
    localStorage.setItem('pelusa_mensajes_chat', JSON.stringify(convs));
}


var estrellaSeleccionada = 0;

function getComentarios() { return JSON.parse(localStorage.getItem('pelusa_comentarios') || '[]'); }
function guardarComentarios(lista) { localStorage.setItem('pelusa_comentarios', JSON.stringify(lista)); }

function seleccionarEstrella(val) {
    estrellaSeleccionada = val;
    document.querySelectorAll('.estrella-sel').forEach(function (e, i) { e.classList.toggle('activa', i < val); });
}

function publicarComentario() {
    var sesion = getSesion();
    if (!sesion) return;
    var texto = document.getElementById('com-texto').value.trim();
    var producto = document.getElementById('com-producto').value;
    var err = document.getElementById('error-comentario');
    err.style.display = 'none';
    if (!estrellaSeleccionada) { err.textContent = 'Por favor selecciona una calificación.'; err.style.display = 'block'; return; }
    if (!texto) { err.textContent = 'Por favor escribe tu comentario.'; err.style.display = 'block'; return; }
    var nuevo = { id: Date.now(), usuario: sesion.nombre, email: sesion.email, estrellas: estrellaSeleccionada, producto: producto || 'General', texto: texto, fecha: new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }), likes: 0, likedBy: [] };
    var lista = getComentarios();
    lista.unshift(nuevo);
    guardarComentarios(lista);
    document.getElementById('com-texto').value = '';
    document.getElementById('com-producto').value = '';
    estrellaSeleccionada = 0;
    document.querySelectorAll('.estrella-sel').forEach(function (e) { e.classList.remove('activa'); });
    renderizarComentarios();
    renderizarResumen();
}

function darLikeComentario(id) {
    var sesion = getSesion();
    if (!sesion) { alert('Inicia sesión para dar like 🔐'); return; }
    var lista = getComentarios();
    var com = lista.find(function (c) { return c.id === id; });
    if (!com) return;
    var idx = com.likedBy.indexOf(sesion.email);
    if (idx === -1) { com.likes++; com.likedBy.push(sesion.email); }
    else { com.likes--; com.likedBy.splice(idx, 1); }
    guardarComentarios(lista);
    renderizarComentarios();
    renderizarResumen();
}

function inicialToAvatar(nombre) { return nombre ? nombre.charAt(0).toUpperCase() : '?'; }
function estrellasHTML(n) { var s = ''; for (var i = 1; i <= 5; i++) { s += i <= n ? '★' : '☆'; } return s; }

function renderizarComentarios() {
    var lista = document.getElementById('listaComentarios');
    if (!lista) return;
    var sesion = getSesion();
    var comentarios = getComentarios();
    if (!comentarios.length) { lista.innerHTML = '<div class="sin-comentarios">¡Sé la primera en dejar una reseña! 🌸</div>'; return; }
    lista.innerHTML = comentarios.map(function (c) {
        var liked = sesion && c.likedBy.indexOf(sesion.email) !== -1;
        return (
            '<div class="tarjeta-comentario">' +
            '<div class="com-header">' +
            '<div class="com-avatar">' + inicialToAvatar(c.usuario) + '</div>' +
            '<div class="com-meta">' +
            '<div class="com-nombre">' + c.usuario + '</div>' +
            '<div class="com-fecha">' + c.fecha + '</div>' +
            '</div>' +
            '<div class="com-estrellas">' + estrellasHTML(c.estrellas) + '</div>' +
            '</div>' +
            (c.producto !== 'General' ? '<span class="com-producto-tag">🧶 ' + c.producto + '</span>' : '') +
            '<p class="com-texto">' + c.texto + '</p>' +
            '<div class="com-footer">' +
            '<button class="btn-like-com' + (liked ? ' liked' : '') + '" onclick="darLikeComentario(' + c.id + ')">❤️ ' + c.likes + '</button>' +
            '</div></div>'
        );
    }).join('');
}

function renderizarResumen() {
    var comentarios = getComentarios();
    var totalEl = document.getElementById('totalResenas');
    var promedioEl = document.getElementById('promedioRating');
    var estrellasEl = document.getElementById('estrellasPromedio');
    var barrasEl = document.getElementById('barrasRating');
    if (!totalEl) return;
    var total = comentarios.length;
    totalEl.textContent = total + ' reseña' + (total !== 1 ? 's' : '');
    if (!total) { promedioEl.textContent = '—'; estrellasEl.textContent = '☆☆☆☆☆'; if (barrasEl) barrasEl.innerHTML = ''; return; }
    var suma = comentarios.reduce(function (acc, c) { return acc + c.estrellas; }, 0);
    var promedio = (suma / total).toFixed(1);
    promedioEl.textContent = promedio;
    estrellasEl.textContent = estrellasHTML(Math.round(parseFloat(promedio)));
    if (barrasEl) {
        var counts = [0, 0, 0, 0, 0];
        comentarios.forEach(function (c) { if (c.estrellas >= 1 && c.estrellas <= 5) counts[c.estrellas - 1]++; });
        barrasEl.innerHTML = [5, 4, 3, 2, 1].map(function (n) {
            var pct = total > 0 ? Math.round((counts[n - 1] / total) * 100) : 0;
            return '<div class="barra-fila"><span class="barra-label">' + n + '★</span><div class="barra-bg"><div class="barra-fill" style="width:' + pct + '%"></div></div><span class="barra-cant">' + counts[n - 1] + '</span></div>';
        }).join('');
    }
}

function inicializarPaginaComentarios() {
    if (!document.getElementById('listaComentarios')) return;
    var sel = document.getElementById('com-producto');
    if (sel) {
        sel.innerHTML = '<option value="">General / varios</option>' +
            PRODUCTOS.map(function (p) { return '<option value="' + p.nombre + '">' + p.nombre + '</option>'; }).join('');
    }
    var sesion = getSesion();
    var avisoBloq = document.getElementById('aviso-login-comentario');
    var formCom = document.getElementById('form-comentario');
    if (sesion) { if (avisoBloq) avisoBloq.style.display = 'none'; if (formCom) formCom.style.display = 'block'; }
    else { if (avisoBloq) avisoBloq.style.display = 'block'; if (formCom) formCom.style.display = 'none'; }
    renderizarComentarios();
    renderizarResumen();
}

document.addEventListener('DOMContentLoaded', async function () {
    inyectarHeader();
    inyectarFooter();
    await cargarDatosDesdeAPI();
    renderizarDestacados();
    renderizarCatalogo();
    renderizarGaleria();
    rellenarSelectProductos();
    agregarBotonUsuario();
    inicializarPaginaComentarios();
    renderizarCarrito();
    if (!window.location.pathname.endsWith('panel.html')) {
        inyectarChat();
    }
    if (window.location.hash === '#admin') {
        history.replaceState(null, '', window.location.pathname);
        setTimeout(function () { abrirPanelAdmin(); }, 400);
    }

    var params = new URLSearchParams(window.location.search);
    var cat = params.get('cat');
    if (cat) {
        var btn = document.querySelector('.filtro-btn[onclick*="' + cat + '"]');
        if (btn) filtrar(cat, btn);
    }
    var prod = params.get('producto');
    if (prod) {
        var select = document.getElementById('producto');
        if (select) {
            for (var opt of select.options) {
                if (opt.text.toLowerCase().includes(prod.toLowerCase())) { opt.selected = true; break; }
            }
            actualizarPrecio();
        }
    }
});


var _convActivaEmail = null;

function abrirPanelAdmin() {
    var sesion = getSesion();
    if (!sesion || !sesion.esAdmin) return;
    var modal = document.getElementById('modal-admin');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-admin';
        modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:20px;box-sizing:border-box;overflow-y:auto';
        modal.onclick = function (e) { if (e.target === modal) modal.remove(); };
        document.body.appendChild(modal);
    }
    renderAdminPanel(modal);
}

function renderAdminPanel(modal) {
    var pedidos = JSON.parse(localStorage.getItem('pelusa_pedidos') || '[]');
    var convs = JSON.parse(localStorage.getItem('pelusa_mensajes_chat') || '[]');
    var estadoColor = { pendiente: '#f0a500', confirmado: '#27ae60', enviado: '#2980b9', entregado: '#8e44ad', cancelado: '#e74c3c' };

    var tablaPedidos = pedidos.length === 0
        ? '<p style="color:#aaa;text-align:center;padding:20px">No hay pedidos aún</p>'
        : pedidos.slice().reverse().map(function (p, i) {
            var realIdx = pedidos.length - 1 - i;
            var color = estadoColor[p.estado] || '#aaa';
            var items = (p.items || []).map(function (x) { return x.nombre + ' ×' + x.cantidad; }).join(', ');
            var metBadge = p.metodo === 'transferencia' ? '🏦' : p.metodo === 'tarjeta' ? '💳' : '💵';
            return '<div style="border:1px solid #e8c9b0;border-radius:10px;padding:13px;margin-bottom:10px;background:#fff9f5">' +
                '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;margin-bottom:5px">' +
                '<b style="color:#5b3b2e">' + p.nombre + '</b>' +
                '<span style="font-size:11px;color:#aaa">' + p.fecha + '</span>' +
                '</div>' +
                '<div style="font-size:12px;color:#888;margin-bottom:7px">' + items + '</div>' +
                '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">' +
                '<span>' + metBadge + ' <b>$' + p.total + '</b></span>' +
                '<div style="display:flex;align-items:center;gap:6px">' +
                '<select onchange="cambiarEstadoPedido(' + realIdx + ',this.value)" style="font-size:12px;border-radius:6px;padding:3px 6px;border:none;background:' + color + ';color:#fff;cursor:pointer">' +
                ['pendiente', 'confirmado', 'enviado', 'entregado', 'cancelado'].map(function (e) { return '<option value="' + e + '"' + (p.estado === e ? ' selected' : '') + ' style="background:#fff;color:#333">' + e + '</option>'; }).join('') +
                '</select>' +
                (p.telefono ? '<a href="https://wa.me/52' + p.telefono.replace(/\D/g, '') + '?text=' + encodeURIComponent('¡Hola ' + p.nombre + '! 🧶 Te escribo sobre tu pedido en Pelusa Crochet.') + '" target="_blank" style="font-size:11px;background:#25d366;color:#fff;padding:3px 9px;border-radius:6px;text-decoration:none">WhatsApp</a>' : '') +
                '</div></div></div>';
        }).join('');

    var listaConvs = convs.length === 0
        ? '<p style="color:#aaa;font-size:13px;padding:20px;text-align:center">No hay conversaciones aún</p>'
        : convs.slice().reverse().map(function (conv) {
            var ultimoMsg = conv.mensajes.length ? conv.mensajes[conv.mensajes.length - 1].content : '';
            var hayNuevo = conv.mensajes.some(function (m) { return m.role === 'user' && !m.leidoPorAna; });
            return '<div class="admin-conv-item" data-email="' + (conv.email || '') + '" onclick="seleccionarConvAdmin(\'' + (conv.email || '') + '\',this)" style="padding:10px 12px;cursor:pointer;border-bottom:1px solid #f0e0d0;' + (hayNuevo ? 'background:#fff3e8' : '') + '">' +
                '<div style="display:flex;justify-content:space-between">' +
                '<b style="font-size:13px;color:#5b3b2e">' + (conv.nombre || 'Visitante') + (hayNuevo ? ' 🔴' : '') + '</b>' +
                '<span style="font-size:10px;color:#aaa">' + (conv.fecha || '') + '</span>' +
                '</div>' +
                '<div style="font-size:11px;color:#aaa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:160px">' + ultimoMsg.substring(0, 45) + (ultimoMsg.length > 45 ? '...' : '') + '</div>' +
                '</div>';
        }).join('');

    modal.innerHTML =
        '<div style="background:#fff;border-radius:18px;max-width:620px;width:100%;margin:20px auto;padding:24px;position:relative">' +
        '<button onclick="document.getElementById(\'modal-admin\').remove()" style="position:absolute;top:14px;right:16px;background:none;border:none;font-size:20px;cursor:pointer;color:#aaa">✕</button>' +
        '<h2 style="margin:0 0 4px;color:#5b3b2e">🛠 Panel de Ana</h2>' +
        '<p style="font-size:13px;color:#aaa;margin-bottom:18px">Gestiona pedidos y conversaciones</p>' +
        '<div style="display:flex;gap:8px;margin-bottom:18px">' +
        '<button id="tab-btn-pedidos" onclick="mostrarTabAdmin(\'pedidos\')" style="flex:1;padding:8px;border-radius:8px;border:2px solid #d38b5d;background:#d38b5d;color:#fff;cursor:pointer;font-weight:600">📦 Pedidos (' + pedidos.length + ')</button>' +
        '<button id="tab-btn-mensajes" onclick="mostrarTabAdmin(\'mensajes\')" style="flex:1;padding:8px;border-radius:8px;border:2px solid #d38b5d;background:#fff;color:#d38b5d;cursor:pointer;font-weight:600">💬 Mensajes (' + convs.length + ')</button>' +
        '</div>' +
        '<div id="admin-tab-pedidos">' + tablaPedidos + '</div>' +
        '<div id="admin-tab-mensajes" style="display:none">' +
        '<div style="display:flex;gap:0;height:380px;border:1px solid #e8c9b0;border-radius:12px;overflow:hidden">' +
        '<div id="admin-lista-convs" style="width:38%;border-right:1px solid #e8c9b0;overflow-y:auto;background:#fff9f5">' + listaConvs + '</div>' +
        '<div style="flex:1;display:flex;flex-direction:column;background:#fff">' +
        '<div id="admin-chat-header" style="padding:11px 14px;background:#5b3b2e;color:#fff;font-size:13px;font-weight:600">← Selecciona una conversación</div>' +
        '<div id="admin-chat-msgs" style="flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:6px"></div>' +
        '<div id="admin-input-area" style="display:none;padding:10px;border-top:1px solid #e8c9b0;display:flex;gap:8px">' +
        '<input type="text" id="admin-chat-input" placeholder="Escribe tu respuesta..." style="flex:1;padding:8px 12px;border:1px solid #e0cfc0;border-radius:20px;font-size:13px;outline:none" onkeydown="if(event.key===\'Enter\')enviarRespuestaAdmin()">' +
        '<button onclick="enviarRespuestaAdmin()" style="background:#d38b5d;color:#fff;border:none;border-radius:20px;padding:8px 14px;cursor:pointer">➤</button>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>';
}

function mostrarTabAdmin(cual) {
    document.getElementById('admin-tab-pedidos').style.display = cual === 'pedidos' ? 'block' : 'none';
    document.getElementById('admin-tab-mensajes').style.display = cual === 'mensajes' ? 'block' : 'none';
    document.getElementById('tab-btn-pedidos').style.background = cual === 'pedidos' ? '#d38b5d' : '#fff';
    document.getElementById('tab-btn-pedidos').style.color = cual === 'pedidos' ? '#fff' : '#d38b5d';
    document.getElementById('tab-btn-mensajes').style.background = cual === 'mensajes' ? '#d38b5d' : '#fff';
    document.getElementById('tab-btn-mensajes').style.color = cual === 'mensajes' ? '#fff' : '#d38b5d';
}

function seleccionarConvAdmin(email, el) {
    _convActivaEmail = email;
    document.querySelectorAll('.admin-conv-item').forEach(function (x) { x.style.background = ''; });
    if (el) el.style.background = '#ffe8d6';

    var convs = JSON.parse(localStorage.getItem('pelusa_mensajes_chat') || '[]');
    var conv = convs.find(function (c) { return (c.email || '') === email; });
    if (!conv) return;

    conv.mensajes.forEach(function (m) { if (m.role === 'user') m.leidoPorAna = true; });
    var idx = convs.findIndex(function (c) { return (c.email || '') === email; });
    if (idx >= 0) { convs[idx] = conv; localStorage.setItem('pelusa_mensajes_chat', JSON.stringify(convs)); }

    document.getElementById('admin-chat-header').textContent = '💬 ' + (conv.nombre || 'Visitante') + (conv.email ? '  ·  ' + conv.email : '');

    var cont = document.getElementById('admin-chat-msgs');
    cont.innerHTML = conv.mensajes.map(function (m) {
        var esAna = m.role === 'assistant';
        return '<div style="max-width:82%;padding:7px 11px;border-radius:12px;font-size:12px;line-height:1.5;' +
            (esAna ? 'background:#f5e6d3;align-self:flex-end;color:#5b3b2e;border-bottom-right-radius:3px' : 'background:#f0f0f0;align-self:flex-start;color:#333;border-bottom-left-radius:3px') + '">' +
            '<span style="font-size:10px;color:' + (esAna ? '#d38b5d' : '#999') + ';display:block;margin-bottom:2px">' + (esAna ? (m.porAna ? '🌸 Ana (manual)' : '🤖 Ana (IA)') : '👤 ' + (conv.nombre || 'Cliente')) + '</span>' +
            m.content + '</div>';
    }).join('');
    cont.scrollTop = cont.scrollHeight;

    document.getElementById('admin-input-area').style.display = 'flex';
    setTimeout(function () { var inp = document.getElementById('admin-chat-input'); if (inp) inp.focus(); }, 100);
}

function enviarRespuestaAdmin() {
    var input = document.getElementById('admin-chat-input');
    if (!input || !_convActivaEmail) return;
    var texto = input.value.trim();
    if (!texto) return;
    input.value = '';

    var convs = JSON.parse(localStorage.getItem('pelusa_mensajes_chat') || '[]');
    var idx = convs.findIndex(function (c) { return (c.email || '') === _convActivaEmail; });
    if (idx < 0) return;
    convs[idx].mensajes.push({ role: 'assistant', content: texto, porAna: true, leidoPorAna: true });
    convs[idx].fecha = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
    localStorage.setItem('pelusa_mensajes_chat', JSON.stringify(convs));

    seleccionarConvAdmin(_convActivaEmail, null);
}

function cambiarEstadoPedido(idx, nuevoEstado) {
    var pedidos = JSON.parse(localStorage.getItem('pelusa_pedidos') || '[]');
    if (pedidos[idx]) { pedidos[idx].estado = nuevoEstado; localStorage.setItem('pelusa_pedidos', JSON.stringify(pedidos)); }
}
