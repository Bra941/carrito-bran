// main.js - compiled from TypeScript
const productos = [
    { id: 1, nombre: "Laptop ASUS", precio: 15000, imagen: "img/laptop.jpg" },
    { id: 2, nombre: "Mouse Gamer", precio: 450, imagen: "img/mouse.jpg" },
    { id: 3, nombre: "Monitor 24''", precio: 3200, imagen: "img/monitor.jpg" },
    { id: 4, nombre: "Teclado Mecánico", precio: 1200, imagen: "img/teclado.jpg" }
];
// sections
const loginSection = document.getElementById('loginSection');
const tiendaSection = document.getElementById('tiendaSection');
const carritoSection = document.getElementById('carritoSection');
const ticketSection = document.getElementById('ticketSection');
// login elements
const nombreUsuario = document.getElementById('nombreUsuario');
const password = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');
const registrarBtn = document.getElementById('registrarBtn');
loginBtn.addEventListener('click', () => {
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const u = usuarios.find(x => x.nombre === nombreUsuario.value && x.password === password.value);
    if (u) {
        localStorage.setItem('usuarioActivo', u.nombre);
        mostrarTienda();
    }
    else {
        alert('Usuario o contraseña incorrectos');
    }
});
registrarBtn.addEventListener('click', () => {
    let usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    if (!nombreUsuario.value || !password.value) {
        alert('Completa los campos');
        return;
    }
    if (usuarios.find(x => x.nombre === nombreUsuario.value)) {
        alert('Usuario ya existe');
        return;
    }
    usuarios.push({ nombre: nombreUsuario.value, password: password.value });
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    alert('Registro exitoso. Ahora inicia sesión.');
});
// tienda
function mostrarTienda() {
    loginSection.classList.add('oculto');
    ticketSection.classList.add('oculto');
    carritoSection.classList.add('oculto');
    tiendaSection.classList.remove('oculto');
    renderProductos();
    actualizarContador();
}
const productosDiv = document.getElementById('productos');
function renderProductos() {
    productosDiv.innerHTML = '';
    productos.forEach(p => {
        const html = `<div class="product">
      <img src="${p.imagen}" alt="${p.nombre}">
      <h3>${p.nombre}</h3>
      <p>$${p.precio}</p>
      <button data-id="${p.id}">Agregar</button>
    </div>`;
        productosDiv.insertAdjacentHTML('beforeend', html);
    });
    productosDiv.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => agregarAlCarrito(Number(btn.dataset.id)));
    });
}
function obtenerCarrito() { return JSON.parse(localStorage.getItem('carrito') || '[]'); }
function guardarCarrito(c) { localStorage.setItem('carrito', JSON.stringify(c)); }
function agregarAlCarrito(id) {
    const prod = productos.find(p => p.id === id);
    if (!prod)
        return;
    const carrito = obtenerCarrito();
    carrito.push(prod);
    guardarCarrito(carrito);
    alert(prod.nombre + ' agregado al carrito');
    actualizarContador();
}
// carrito view
const carritoDiv = document.getElementById('carrito');
const subtotalEl = document.getElementById('subtotal');
const ivaEl = document.getElementById('iva');
const totalEl = document.getElementById('total');
document.getElementById('verCarrito').addEventListener('click', () => {
    tiendaSection.classList.add('oculto');
    carritoSection.classList.remove('oculto');
    renderCarrito();
});
document.getElementById('volverBtn').addEventListener('click', () => { carritoSection.classList.add('oculto'); tiendaSection.classList.remove('oculto'); });
function renderCarrito() {
    const carrito = obtenerCarrito();
    carritoDiv.innerHTML = '';
    let subtotal = 0;
    carrito.forEach((p, i) => {
        subtotal += p.precio;
        const row = `<div class="product-row"><div>${p.nombre} - $${p.precio}</div><div><button data-index="${i}">Eliminar</button></div></div>`;
        carritoDiv.insertAdjacentHTML('beforeend', row);
    });
    subtotalEl.textContent = 'Subtotal: $' + subtotal.toFixed(2);
    const iva = subtotal * 0.16;
    ivaEl.textContent = 'IVA (16%): $' + iva.toFixed(2);
    const total = subtotal + iva;
    totalEl.textContent = 'Total: $' + total.toFixed(2);
    carritoDiv.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
        const idx = Number(b.dataset.index);
        eliminar(idx);
    }));
}
function eliminar(index) {
    const carrito = obtenerCarrito();
    carrito.splice(index, 1);
    guardarCarrito(carrito);
    renderCarrito();
    actualizarContador();
}
// comprar -> ticket
document.getElementById('comprarBtn').addEventListener('click', () => {
    const carrito = obtenerCarrito();
    if (carrito.length === 0) {
        alert('Carrito vacío');
        return;
    }
    const usuario = localStorage.getItem('usuarioActivo') || 'Anonimo';
    const fecha = new Date().toLocaleString();
    const subtotal = carrito.reduce((s, p) => s + p.precio, 0);
    const iva = subtotal * 0.16;
    const total = subtotal + iva;
    const ticket = { usuario, fecha, items: carrito, subtotal, iva, total };
    localStorage.setItem('ticket', JSON.stringify(ticket));
    guardarCarrito([]);
    actualizarContador();
    carritoSection.classList.add('oculto');
    mostrarTicket();
});
// ticket
const ticketDiv = document.getElementById('ticket');
function mostrarTicket() {
    const ticket = JSON.parse(localStorage.getItem('ticket') || 'null');
    if (!ticket)
        return;
    ticketSection.classList.remove('oculto');
    ticketDiv.innerHTML = `<p>Usuario: ${ticket.usuario}</p><p>Fecha: ${ticket.fecha}</p><hr>`;
    ticket.items.forEach((it) => ticketDiv.innerHTML += `<div>${it.nombre} - $${it.precio}</div>`);
    ticketDiv.innerHTML += `<hr><p>Subtotal: $${ticket.subtotal.toFixed(2)}</p><p>IVA (16%): $${ticket.iva.toFixed(2)}</p><h3>Total: $${ticket.total.toFixed(2)}</h3>`;
}
document.getElementById('nuevaCompra').addEventListener('click', () => {
    ticketSection.classList.add('oculto');
    tiendaSection.classList.remove('oculto');
});
function actualizarContador() {
    const c = obtenerCarrito().length;
    document.getElementById('contador').textContent = String(c);
}
// auto-show tienda if logged in
if (localStorage.getItem('usuarioActivo'))
    mostrarTienda();
