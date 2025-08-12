let tablaActual = 'paciente'; // Cambia a 'citas', 'medico', 'centro_medico'
const apiBase = 'http://localhost:5000';
const lista = document.getElementById('lista');
const modal = new bootstrap.Modal(document.getElementById('modalCRUD'));

// Campos dinámicos (pacientes por defecto)
const campos = {
    id: document.getElementById('idRegistro'),
    campo1: document.getElementById('campo1'),
    campo2: document.getElementById('campo2'),
    campo3: document.getElementById('campo3')
};

document.getElementById('abrirModal').addEventListener('click', () => {
    limpiarFormulario();
    document.getElementById('btnEliminar').style.display = 'none';
    modal.show();
});

document.getElementById('btnGuardar').addEventListener('click', guardarRegistro);
document.getElementById('btnEliminar').addEventListener('click', eliminarRegistro);

function limpiarFormulario() {
    Object.values(campos).forEach(c => c.value = '');
}

// Cargar registros
function cargarRegistros() {
    fetch(`${apiBase}/${tablaActual}`)
        .then(res => res.json())
        .then(data => {
            lista.innerHTML = '';
            data.forEach(item => {
                const li = document.createElement('li');
                li.className = 'list-group-item d-flex justify-content-between align-items-center';
                li.innerHTML = `
                    ${Object.values(item).slice(1).join(' | ')}
                    <button class="btn btn-sm btn-warning">
                        <i class="bi bi-pencil-square"></i>
                    </button>
                `;
                li.querySelector('button').addEventListener('click', () => editarRegistro(item));
                lista.appendChild(li);
            });
        });
}

// Guardar (crear o actualizar)
function guardarRegistro() {
    const registro = {
        campo1: campos.campo1.value,
        campo2: campos.campo2.value,
        campo3: campos.campo3.value
    };

    const id = campos.id.value;
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${apiBase}/${tablaActual}/${id}` : `${apiBase}/${tablaActual}`;

    fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registro)
    }).then(() => {
        modal.hide();
        cargarRegistros();
    });
}

// Eliminar registro
function eliminarRegistro() {
    const id = campos.id.value;
    if (!id) return;
    fetch(`${apiBase}/${tablaActual}/${id}`, { method: 'DELETE' })
        .then(() => {
            modal.hide();
            cargarRegistros();
        });
}

// Editar registro
function editarRegistro(item) {
    const valores = Object.values(item);
    campos.id.value = valores[0];
    campos.campo1.value = valores[1] || '';
    campos.campo2.value = valores[2] || '';
    campos.campo3.value = valores[3] || '';
    document.getElementById('btnEliminar').style.display = 'inline-block';
    modal.show();
}

// Inicial
cargarRegistros();
