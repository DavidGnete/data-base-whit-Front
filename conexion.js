const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mysql = require('mysql2');


const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'ocampo.2025',
    database: 'hospital'
});

function leerCSV(nombreArchivo, callback) {
    const resultados = [];

    fs.createReadStream(path.join(__dirname, nombreArchivo))

    .pipe(csv())
    .on('data', (fila) => resultados.push(fila))
    .on('end', () => callback(resultados));
}


function insertarDatos (tabla,datos,columnasomitir, callback) {
    if (datos.length === 0) return callback();

    const columnas = Object.keys(datos[0]).filter(col => !columnasomitir.includes(col));
    const valores = datos.map(obj => columnas.map(col => obj[col]));

    const  sql = `INSERT INTO ${tabla} (${columnas.join(',')}) VALUES ?`;

    db.query(sql,[valores], (err) => {
        if (err) console.error(`error insertando en ${tabla}:`, err);
        else console.log(`datos insertados ${datos.length} registros en ${tabla}`);
        callback();
    });
}


leerCSV('centromedico.csv', (centros) => {
    insertarDatos('centro_medico', centros, ['id_CENTROMEDICO'], () => {
        leerCSV('medico.csv', (medicos) => {
            insertarDatos('medico', medicos, ['ID_MEDICO'], () => {
                leerCSV('paciente.csv',(paciente) =>{
                    insertarDatos('paciente', paciente, ['ID_paciente'], () => {
                        leerCSV('citas.csv', (citas) => {
                            insertarDatos('citas',citas, ['ID_citas'], () => {
                                console.log('Carga masiva completada');
                                db.end();
                            });
                        });
                    });
                });
            });
        });
    });
});