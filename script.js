// Obtener las transacciones del almacenamiento local o usar un array vacío
let transacciones = JSON.parse(localStorage.getItem('transacciones')) || [];

const saldoElement = document.getElementById('saldo');
const listaTransacciones = document.getElementById('lista-transacciones');
const descripcionInput = document.getElementById('descripcion');
const montoInput = document.getElementById('monto');
const tipoSelect = document.getElementById('tipo');

// *** 1. LÓGICA DE ELIMINACIÓN ***
// Función global que se llama desde el botón 'X' en el HTML
function eliminarTransaccion(id) {
    // Filtrar la lista: crea una nueva lista sin la transacción que tiene el ID dado
    transacciones = transacciones.filter(trans => trans.id !== id);
    actualizarDOM();
}

// *** 2. LÓGICA DE VISUALIZACIÓN Y CÁLCULO ***
function actualizarDOM() {
    // Calcular el Saldo Total
    const saldoTotal = transacciones.reduce((acc, trans) => acc + trans.monto, 0);

    // Formatear y mostrar el saldo
    saldoElement.textContent = saldoTotal.toLocaleString('es-ES', {
        style: 'currency',
        currency: 'EUR' // Puedes cambiar a tu moneda
    });
    // Cambiar color: verde si >= 0, rojo si < 0
    saldoElement.style.color = saldoTotal >= 0 ? '#28a745' : '#dc3545';

    // Limpiar y re-renderizar la lista de transacciones
    listaTransacciones.innerHTML = '';

    transacciones.forEach(trans => {
        const li = document.createElement('li');

        // Formateo del monto con signo
        const montoFormateado = trans.monto.toLocaleString('es-ES', {
            style: 'currency',
            currency: 'EUR',
            signDisplay: 'always'
        });

        const claseMonto = trans.tipo === 'ingreso' ? 'monto-ingreso' : 'monto-egreso';

        // Estructura del elemento de la lista (incluyendo el botón de eliminar)
        li.innerHTML = `
            <span>${trans.descripcion}</span>
            <div style="display: flex; align-items: center;">
                <span class="${claseMonto}" style="margin-right: 10px;">${montoFormateado}</span>
                <button onclick="eliminarTransaccion(${trans.id})" class="boton-eliminar">X</button>
            </div>
        `;

        listaTransacciones.appendChild(li);
    });

    // Guardar los datos actualizados en localStorage
    localStorage.setItem('transacciones', JSON.stringify(transacciones));
}

// *** 3. LÓGICA DE INGRESO DE DATOS ***
function agregarTransaccion() {
    const descripcion = descripcionInput.value.trim();
    let monto = parseFloat(montoInput.value);
    const tipo = tipoSelect.value;

    // Validación
    if (!descripcion || isNaN(monto) || monto === 0) {
        alert('Por favor, ingresa una descripción y un monto válido.');
        return;
    }

    // Ajustar el signo del monto basado en el tipo seleccionado
    if (tipo === 'egreso' && monto > 0) {
        monto = -Math.abs(monto);
    } else if (tipo === 'ingreso' && monto < 0) {
        monto = Math.abs(monto);
    }

    const nuevaTransaccion = {
        // Usamos Date.now() para generar un ID único basado en el tiempo actual
        id: Date.now(),
        descripcion: descripcion,
        monto: monto,
        tipo: tipo
    };

    // Añadir la nueva transacción y actualizar
    transacciones.push(nuevaTransaccion);
    actualizarDOM();

    // Limpiar el formulario para la siguiente entrada
    descripcionInput.value = '';
    montoInput.value = '';
    tipoSelect.value = 'ingreso';
}

// Hacer la función agregarTransaccion accesible globalmente (importante para el onclick en index.html)
window.agregarTransaccion = agregarTransaccion;
window.eliminarTransaccion = eliminarTransaccion;

// Inicializar la aplicación al cargar la página
actualizarDOM();