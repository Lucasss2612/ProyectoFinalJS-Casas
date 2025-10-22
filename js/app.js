// Utilidad para formatear moneda ARS
const fmt = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });

// Estado
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// Elementos del DOM
const contProductos = document.getElementById("productos");
const ulCarrito = document.getElementById("lista-carrito");
const totalEl = document.getElementById("total");
const botonFinalizar = document.getElementById("btn-comprar");

// Cargar productos desde JSON
fetch("data/productos.json")
  .then(res => {
    if (!res.ok) throw new Error("No se pudo cargar productos.json");
    return res.json();
  })
  .then(data => {
    mostrarProductos(data);
    renderCarrito();
  })
  .catch(err => {
    console.error(err);
    contProductos.innerHTML = `<p style="color:#b00">Error al cargar productos. Ver consola.</p>`;
  });

// Mostrar productos en pantalla
function mostrarProductos(productos) {
  contProductos.innerHTML = "";

  productos.forEach(prod => {
    const card = document.createElement("div");
    card.className = "producto-card";
    card.innerHTML = `
      <h3>${prod.nombre}</h3>
      <p>Precio: ${fmt.format(prod.precio)}</p>
      <button class="btn-agregar">Agregar al carrito</button>
    `;

    card.querySelector(".btn-agregar").addEventListener("click", () => {
      agregarAlCarrito(prod);
    });

    contProductos.appendChild(card);
  });
}

// Agregar producto al carrito
function agregarAlCarrito(producto) {
  const existe = carrito.find(item => item.id === producto.id);
  if (existe) {
    existe.cantidad++;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }
  persistir();
  renderCarrito();
}

// Render del carrito (sin borrar el contenedor)
function renderCarrito() {
  ulCarrito.innerHTML = "";

  if (carrito.length === 0) {
    ulCarrito.innerHTML = `<li class="carrito-item"><span>Tu carrito está vacío</span></li>`;
  } else {
    carrito.forEach(item => {
      const li = document.createElement("li");
      li.className = "carrito-item";
      li.innerHTML = `
        <span>${item.nombre} x ${item.cantidad} — ${fmt.format(item.precio * item.cantidad)}</span>
        <div>
          <button data-accion="aumentar" data-id="${item.id}">+</button>
          <button data-accion="disminuir" data-id="${item.id}">-</button>
          <button class="btn-eliminar" data-accion="eliminar" data-id="${item.id}">Eliminar</button>
        </div>
      `;
      ulCarrito.appendChild(li);
    });
  }

  actualizarTotal();

  // Delegación de eventos para + / - / eliminar
  ulCarrito.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const id = Number(e.currentTarget.dataset.id);
      const accion = e.currentTarget.dataset.accion;

      if (accion === "aumentar") return aumentarCantidad(id);
      if (accion === "disminuir") return disminuirCantidad(id);
      if (accion === "eliminar") return eliminarItem(id);
    });
  });
}

// Aumentar cantidad
function aumentarCantidad(id) {
  const producto = carrito.find(p => p.id === id);
  if (producto) {
    producto.cantidad++;
    persistir();
    renderCarrito();
  }
}

// Disminuir cantidad o eliminar
function disminuirCantidad(id) {
  const index = carrito.findIndex(p => p.id === id);
  if (index !== -1) {
    carrito[index].cantidad--;
    if (carrito[index].cantidad <= 0) {
      carrito.splice(index, 1);
    }
    persistir();
    renderCarrito();
  }
}

// Eliminar item completo (usa tu .btn-eliminar)
function eliminarItem(id) {
  carrito = carrito.filter(p => p.id !== id);
  persistir();
  renderCarrito();
}

// Total
function actualizarTotal() {
  const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  totalEl.textContent = `Total: ${fmt.format(total)}`;
}

// Persistencia
function persistir() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

// Finalizar compra
if (botonFinalizar) {
  botonFinalizar.addEventListener("click", () => {
    if (carrito.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Carrito vacío",
        text: "Agregá al menos un producto antes de finalizar la compra."
      });
      return;
    }

    const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    Swal.fire({
      title: "¡Gracias por tu compra!",
      text: `Tu pedido fue procesado correctamente. Importe: ${fmt.format(total)}`,
      icon: "success"
    });

    carrito = [];
    localStorage.removeItem("carrito");
    renderCarrito();
  });
}
