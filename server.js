// server.js
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const { Pool } = require('pg');
const http = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
/*
const db = new Pool({
  connectionString: 'postgres://usuario:password@localhost:5432/tu_basededatos'
});*/
const db = require('./datos/db.js');




app.use(express.static('public'));
app.use('/previews', express.static('previews'));
app.use(express.json());
app.use(session({ secret: 'supersecret', resave: false, saveUninitialized: false }));

// Configuración de multer para subida de archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB límite
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no permitido. Solo se permiten imágenes.'));
    }
  }
});

app.set('view engine', 'ejs'); //EJS como motor de plantillas
app.set('views', __dirname + '/views');


//rutas

app.get('/', (req, res) => {
  res.render('login.ejs');
});

app.get('/index', (req, res) => { //ruta no utilizada
  res.render('proyectos', {
    login: true,
    email: req.session.email,
    user_id: req.session.userId,
  });
})

app.get('/logout', function (req, res) {
  req.session.destroy(() => {
    res.redirect('/')
  })
});

//db.query('SELECT * FROM usuarios WHERE email = $1', [email]);
app.get('/proyectos', async (req, res) => {
  let id = req.session.userId;
  if (req.session.loggedin) {
    const results = await db.query('SELECT * FROM proyectos WHERE creador_id = $1', [id]);
    if (!results) {
      // Manejar el error, por ejemplo, enviar una respuesta de error
      res.status(500).send('Error en la consulta a la base de datos');
    } else {
      res.render('proyectos.ejs', {
        login: true,
        email: req.session.email,
        proyect: results.rows
      });
    }
  } else {
    // Manejar el caso en el que el usuario no esté autenticado
    res.status(401).send('No estás autenticado');
  }
});

/*
app.get('/colaboradores', async (req, res) => {
  let id = req.session.userId;
  if (req.session.loggedin) {
    const results = await db.query('SELECT * FROM colaboradores WHERE proyecto_id = $1', [id]);
    if (!results) {
      // Manejar el error, por ejemplo, enviar una respuesta de error
      res.status(500).send('Error en la consulta a la base de datos');
    } else {
      res.render('proyectos.ejs', {
        login: true,
        email: req.session.email,
        proyect: results.rows
      });
    }
  } else {
    // Manejar el caso en el que el usuario no esté autenticado
    res.status(401).send('No estás autenticado');
  }
});*/

app.get('/proyecto/:id', async (req, res) => {
  const id = req.params.id;
  try {
    if (req.session.loggedin) {
      const results = await db.query('SELECT * FROM proyectos WHERE id = $1', [id]);
      if (!results) {
        res.status(500).send('Error en la consulta a la base de datos');
      } else {
        res.render('proyecto.ejs', {
          login: true,
          proyect_id: id,
          proyect: results.rows
        });
      }
    } else {
      res.render('index', {
        login: false,
        name: 'Debe iniciar sesión',
      });
    }
  } catch (error) {
    console.error(error);
    res.render('error', {
      message: 'Proyecto no encontrado',
      error: error
    });
  }
});

app.get('/proyectocolaboracion/', async (req, res) => {
  let id = req.session.userId;
  if (req.session.loggedin) {
    const results = await db.query('SELECT proyecto_id,nombre FROM colaboradores,proyectos WHERE id=proyecto_id AND usuario_id = $1', [id]);
    if (!results) {
      // Manejar el error, por ejemplo, enviar una respuesta de error
      res.status(500).send('Error en la consulta a la base de datos');
    } else {
      res.render('proyectocolaboracion.ejs', {
        login: true,
        email: req.session.email,
        proyect: results.rows
      });
    }
  } else {
    // Manejar el caso en el que el usuario no esté autenticado
    res.status(401).send('No estás autenticado');
  }
});

app.get('/createproyecto/', async (req, res) => {
  try {
    if (req.session.loggedin) {
      res.render('createproyecto.ejs', {
        login: true,
        email: req.session.email,
      });
    } else {
      res.render('login.ejs', {
        login: false,
        name: 'Debe iniciar sesión',
      });
    }
  } catch (error) {
    console.error(error);
    res.render('error', {
      message: 'Error al crear proyecto',
      error: error
    });
  }
});

app.get('/agregacolaborador/:id', async (req, res) => {
  const id = req.params.id;
  try {
    if (req.session.loggedin) {
      const results = await db.query('SELECT email FROM colaboradores,usuarios WHERE usuario_id=id AND proyecto_id = $1', [id]);
      if (!results) {
        res.status(500).send('Error en la consulta a la base de datos');
      } else {
        res.render('agregacolaborador.ejs', {
          login: true,
          proyect_id: id,
          proyect: results.rows
        });
      }
    } else {
      res.render('index', {
        login: false,
        name: 'Debe iniciar sesión',
      });
    }
  } catch (error) {
    console.error(error);
    res.render('error', {
      message: 'Proyecto no encontrado',
      error: error
    });
  }
});



// Registro
app.post('/registro', async (req, res) => {
  const { email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  await db.query('INSERT INTO usuarios (email, password_hash) VALUES ($1, $2)', [email, hash]);
  res.sendStatus(201);
});

// Login
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const result = await db.query('SELECT * FROM usuarios WHERE email = $1', [email]);
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.sendStatus(401);
  req.session.userId = user.id;
  req.session.email = user.email;
  req.session.loggedin = true; //para verificar si el usuario está logueado
  res.sendStatus(200);
});



// Crear proyecto
app.post('/proyectos', async (req, res) => {
  const { nombre } = req.body;
  const userId = req.session.userId;
  const proyecto = await db.query(
    'INSERT INTO proyectos (nombre, creador_id) VALUES ($1, $2) RETURNING id',
    [nombre, userId]
  );
  await db.query('INSERT INTO colaboradores (usuario_id, proyecto_id) VALUES ($1, $2)', [userId, proyecto.rows[0].id]);
  res.json({ proyectoId: proyecto.rows[0].id });
});

app.post('/createproyecto', async (req, res) => {
  const { nombre } = req.body;
  const userId = req.session.userId;
  const proyecto = await db.query(
    'INSERT INTO proyectos (nombre, creador_id) VALUES ($1, $2) RETURNING id',
    [nombre, userId]
  );
  res.json({ id: proyecto.rows[0].id });
  //res.redirect(`/proyecto/${proyecto.rows[0].id}`);
});

app.delete('/eliminarproyecto/:id', async (req, res) => {
  const { id } = req.params;
  await db.query('DELETE FROM proyectos WHERE id = $1', [id]);
  res.sendStatus(200);
});

// agregar colaborador a un proyecto
// Invitar colaborador
app.post('/invitar', async (req, res) => {
  const { email, proyecto_id } = req.body;
  const user = await db.query('SELECT id FROM usuarios WHERE email = $1', [email]);
  if (!user.rows.length) return res.status(404).send('Usuario no encontrado');
  await db.query('INSERT INTO colaboradores (usuario_id, proyecto_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [user.rows[0].id, proyecto_id]);
  res.sendStatus(200);
});

// Endpoint para procesar imágenes con la red neuronal
app.post('/guardar-preview', async (req, res) => {
  try {
    console.log('📸 Recibida solicitud de guardar vista previa');
    const { proyectoId, imageData } = req.body;
    
    console.log('Proyecto ID:', proyectoId);
    console.log('Tamaño de imagen:', imageData ? imageData.length : 'No hay datos');
    
    if (!proyectoId || !imageData) {
      console.log('❌ Faltan datos requeridos');
      return res.status(400).json({ error: 'Faltan datos requeridos' });
    }

    // Crear directorio de previews si no existe
    const previewDir = 'previews/';
    if (!fs.existsSync(previewDir)) {
      console.log('📁 Creando directorio previews');
      fs.mkdirSync(previewDir, { recursive: true });
    }

    // Generar nombre único para la imagen
    const filename = `preview_${proyectoId}_${Date.now()}.png`;
    const filepath = path.join(previewDir, filename);

    console.log('💾 Guardando archivo:', filepath);

    // Convertir base64 a imagen
    const base64Data = imageData.replace(/^data:image\/png;base64,/, '');
    fs.writeFileSync(filepath, base64Data, 'base64');

    console.log('✅ Archivo guardado exitosamente');

    // Actualizar la base de datos con la ruta de la imagen
    console.log('🗄️ Actualizando base de datos...');
    await db.query(
      'UPDATE proyectos SET preview_image = $1 WHERE id = $2',
      [filename, proyectoId]
    );

    console.log('✅ Base de datos actualizada');

    res.json({ success: true, filename });
  } catch (error) {
    console.error('❌ Error al guardar preview:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint para procesar imágenes con la red neuronal
app.post('/procesar-imagen', upload.single('imagen'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se proporcionó ninguna imagen' });
    }

    const imagePath = req.file.path;
    console.log('Procesando imagen:', imagePath);

    // Ejecutar el script de Python para detectar elementos UI
    const pythonProcess = spawn('python', ['ui_detector.py', imagePath]);

    let result = '';
    let errorOutput = '';
    let responded = false;

    pythonProcess.stdout.on('data', (data) => {
      result += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (responded) return; // Evitar múltiples respuestas
      responded = true;

      // Limpiar archivo temporal
      fs.unlink(imagePath, (err) => {
        if (err) console.error('Error al eliminar archivo temporal:', err);
      });

      if (code !== 0) {
        console.error('Error en el proceso de Python:', errorOutput);
        return res.status(500).json({
          error: 'Error al procesar la imagen',
          details: errorOutput
        });
      }

      try {
        // Busca la primera ocurrencia de un array o un objeto JSON
        const jsonStart = result.indexOf('[');
        const jsonEnd = result.lastIndexOf(']');
        const jsonString = result.substring(jsonStart, jsonEnd + 1);
        const detections = JSON.parse(jsonString);

        // Escalar las coordenadas para el canvas
        const scaledDetections = detections.map(detection => {
          return {
            ...detection,
            x: Math.max(0, Math.min(350, Math.floor(detection.x * 0.5))),
            y: Math.max(0, Math.min(500, Math.floor(detection.y * 0.5))),
            w: Math.max(50, Math.min(200, Math.floor(detection.w * 0.5))),
            h: Math.max(30, Math.min(100, Math.floor(detection.h * 0.5)))
          };
        });

        res.json({
          success: true,
          elementos: scaledDetections,
          total: scaledDetections.length
        });
      } catch (parseError) {
        console.error('Error al parsear resultado:', parseError);
        res.status(500).json({
          error: 'Error al procesar la respuesta del detector',
          details: result
        });
      }
    });

    // Timeout de 30 segundos
    setTimeout(() => {
      if (responded) return; // Evitar múltiples respuestas
      responded = true;
      pythonProcess.kill();
      res.status(408).json({ error: 'Timeout al procesar la imagen' });
    }, 30000);

  } catch (error) {
    console.error('Error en /procesar-imagen:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

io.on('connection', (socket) => {
  socket.on('join-proyecto', async (proyectoId) => {
    socket.join(proyectoId);
    try {
      // Obtener pizarras del proyecto
      const pizarras = await db.query('SELECT * FROM pizarras WHERE proyecto_id = $1', [proyectoId]);

      // Si no hay pizarras, crear una por defecto
      if (pizarras.rows.length === 0) {
        const nuevaPizarra = await db.query(
          'INSERT INTO pizarras (proyecto_id, nombre) VALUES ($1, $2) RETURNING id',
          [proyectoId, 'Pizarra 1']
        );
        socket.emit('cargar-proyecto', [[]]);
      } else {
        // Obtener elementos de cada pizarra
        const elementosPorPizarra = [];
        for (const pizarra of pizarras.rows) {
          const elementos = await db.query(
            'SELECT * FROM elementos WHERE pizarra_id = $1',
            [pizarra.id]
          );

          // Procesar cada elemento
          const elementosProcesados = elementos.rows.map(e => {
            try {
              let propiedades = {};
              if (e.propiedades) {
                // Si propiedades es un string, intentar parsearlo
                if (typeof e.propiedades === 'string') {
                  propiedades = JSON.parse(e.propiedades);
                } else if (typeof e.propiedades === 'object') {
                  // Si ya es un objeto, usarlo directamente
                  propiedades = e.propiedades;
                }
              }

              // Asegurar que las propiedades básicas existan
              return {
                id: e.id,
                tipo: e.tipo,
                x: propiedades.x || 0,
                y: propiedades.y || 0,
                w: propiedades.w || 100,
                h: propiedades.h || 50,
                ...propiedades
              };
            } catch (error) {
              console.error('Error al procesar elemento:', error);
              // Devolver un elemento básico en caso de error
              return {
                id: e.id,
                tipo: e.tipo,
                x: 0,
                y: 0,
                w: 100,
                h: 50
              };
            }
          });

          elementosPorPizarra.push(elementosProcesados);
        }

        socket.emit('cargar-proyecto', elementosPorPizarra);
      }
    } catch (error) {
      console.error('Error al cargar proyecto:', error);
      socket.emit('error', 'Error al cargar el proyecto');
    }
  });

  socket.on('ui-update', async ({ proyectoId, data }) => {
    try {
      const elementos = JSON.parse(data);

      // Obtener pizarras existentes del proyecto
      const pizarrasExistentes = await db.query('SELECT * FROM pizarras WHERE proyecto_id = $1 ORDER BY id', [proyectoId]);

      // Si hay más pizarras en la BD que en los datos enviados, eliminar las sobrantes
      if (pizarrasExistentes.rows.length > elementos.length) {
        for (let i = elementos.length; i < pizarrasExistentes.rows.length; i++) {
          const pizarraAEliminar = pizarrasExistentes.rows[i];
          // Primero eliminar todos los elementos de la pizarra
          await db.query('DELETE FROM elementos WHERE pizarra_id = $1', [pizarraAEliminar.id]);
          // Luego eliminar la pizarra
          await db.query('DELETE FROM pizarras WHERE id = $1', [pizarraAEliminar.id]);
          console.log(`Pizarra eliminada: ${pizarraAEliminar.nombre} (ID: ${pizarraAEliminar.id})`);
        }
      }

      // Actualizar o crear pizarras según los datos enviados
      for (let i = 0; i < elementos.length; i++) {
        let pizarraId = pizarrasExistentes.rows[i]?.id;

        if (!pizarraId) {
          // Crear nueva pizarra si no existe
          const nuevaPizarra = await db.query(
            'INSERT INTO pizarras (proyecto_id, nombre) VALUES ($1, $2) RETURNING id',
            [proyectoId, `Pizarra ${i + 1}`]
          );
          pizarraId = nuevaPizarra.rows[0].id;
          console.log(`Nueva pizarra creada: Pizarra ${i + 1} (ID: ${pizarraId})`);
        }

        // Eliminar elementos existentes de esta pizarra
        await db.query('DELETE FROM elementos WHERE pizarra_id = $1', [pizarraId]);

        // Insertar nuevos elementos
        for (const el of elementos[i]) {
          // Crear objeto de propiedades sin el ID
          const propiedades = {
            x: el.x || 0,
            y: el.y || 0,
            w: el.w || 100,
            h: el.h || 50
          };

          // Agregar propiedades específicas según el tipo
          switch (el.tipo) {
            case 'Class':
              propiedades.id = el.id; // Mantener el ID original si existe
              propiedades.name = el.name || 'ClaseNueva';
              propiedades.attributes = el.attributes || ['+ atributo: Tipo'];
              propiedades.methods = el.methods || ['+ metodo(): Tipo'];
              break;
            case 'Association':
              propiedades.from = el.from;
              propiedades.to = el.to;
              propiedades.multOrigen = el.multOrigen || '';
              propiedades.multDestino = el.multDestino || '';
              propiedades.label = el.label || '';
              break;
            case 'Composition':
              propiedades.from = el.from;
              propiedades.to = el.to;
              propiedades.multOrigen = el.multOrigen || '';
              propiedades.multDestino = el.multDestino || '';
              propiedades.label = el.label || '';
              break;
            case 'Aggregation':
              propiedades.from = el.from;
              propiedades.to = el.to;
              propiedades.multOrigen = el.multOrigen || '';
              propiedades.multDestino = el.multDestino || '';
              propiedades.label = el.label || '';
              break;
            case 'Generalization':
              propiedades.from = el.from;
              propiedades.to = el.to;
              propiedades.multOrigen = el.multOrigen || '';
              propiedades.multDestino = el.multDestino || '';
              propiedades.label = el.label || '';
              break;
            case 'Button':
              propiedades.label = el.label || 'Button';
              if (typeof el.refPizarra === 'number') {
                propiedades.refPizarra = el.refPizarra; // <-- Guarda la referencia a la pizarra
              }
              break;
          }

          await db.query(
            'INSERT INTO elementos (pizarra_id, tipo, propiedades) VALUES ($1, $2, $3)',
            [pizarraId, el.tipo, JSON.stringify(propiedades)]
          );
        }
      }

      // Emitir actualización a todos los clientes en la sala
      socket.to(proyectoId).emit('ui-update', { data });
    } catch (error) {
      console.error('Error al actualizar UI:', error);
      socket.emit('error', 'Error al actualizar la interfaz');
    }
  });
});

server.listen(3000, () => console.log('✅ Servidor en http://localhost:3000'));
