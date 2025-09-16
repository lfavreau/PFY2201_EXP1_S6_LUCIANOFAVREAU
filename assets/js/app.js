const estado = {
  productos: [],
  carrito: []
};

/* moneda clp */
function toCLP(valor) {
  return valor.toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });
}

/* mensajes éxito/error/info */
function mostrarMensaje(texto, tipo = 'info') {
  const caja = document.getElementById('mensaje');
  caja.className = 'alert';
  // tipologías BS primary, success, danger, warning, info.
  const map = { info: 'alert-info', exito: 'alert-success', error: 'alert-danger' };
  caja.classList.add(map[tipo] ?? 'alert-info');
  caja.textContent = texto;
  caja.classList.remove('d-none');
  // timer ocultar
  setTimeout(() => caja.classList.add('d-none'), 3500);
}

/* catálogo de productos */
function renderProductos(lista) {
  const cont = document.getElementById('productos');
  cont.innerHTML = '';

  if (!lista || lista.length === 0) {
    cont.innerHTML = '<p class="text-muted">No hay productos para mostrar.</p>';
    return;
  }

  lista.forEach(p => {
    const col = document.createElement('div');
    col.className = 'col-12 col-sm-6 col-md-4';

    col.innerHTML = `
      <div class="card h-100 product-card shadow-sm">
        <img src="${p.image}" alt="${p.title}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${p.title}</h5>
          <p class="price mb-3">${toCLP(p.price)}</p>
          <button class="btn btn-primary mt-auto" data-id="${p.id}">Agregar al carrito</button>
        </div>
      </div>
    `;

    // click event agregar al carro
    col.querySelector('button').addEventListener('click', () => agregarAlCarrito(p.id));
    cont.appendChild(col);
  });
}

/* actualizar vista del carro */
function renderCarrito() {
  const lista = document.getElementById('carritoLista');
  const totalSpan = document.getElementById('carritoTotal');
  lista.innerHTML = '';

  let total = 0;
  estado.carrito.forEach(item => {
    total += item.price * item.cantidad;
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-center';
    li.innerHTML = `
      <span>${item.title} <small class="text-muted">x${item.cantidad}</small></span>
      <span>${toCLP(item.price * item.cantidad)}</span>
    `;
    lista.appendChild(li);
  });

  totalSpan.textContent = toCLP(total);
}

/* agregar producto por id */
function agregarAlCarrito(idProducto) {
  const prod = estado.productos.find(p => p.id === idProducto);
  if (!prod) return;

  const existente = estado.carrito.find(i => i.id === prod.id);
  if (existente) {
    existente.cantidad += 1;
  } else {
    estado.carrito.push({ ...prod, cantidad: 1 });
  }
  renderCarrito();
}

/* búsqueda submit */
function configurarBusqueda() {
  const form = document.getElementById('formBusqueda');
  const input = document.getElementById('inputBusqueda');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = (input.value || '').toLowerCase().trim();
    const filtrados = estado.productos.filter(p => p.title.toLowerCase().includes(q));
    renderProductos(filtrados);
  });
}

/* cargar productos con Fetch API y manejo de errores */
async function cargarProductos() {
  try {
    const resp = await fetch('assets/js/productos.json', { cache: 'no-store' });
    if (!resp.ok) throw new Error('No se pudo cargar el JSON de productos.');
    const data = await resp.json();
    if (!Array.isArray(data)) throw new Error('El formato de datos no es válido.');
    estado.productos = data;
    renderProductos(estado.productos);
  } catch (err) {
    console.error(err);
    mostrarMensaje('No se pudieron cargar los productos. Intenta recargar la página.', 'error');
  }
}

/* Init */
document.addEventListener('DOMContentLoaded', () => {
  configurarBusqueda();
  cargarProductos();
});
