# 🤖 Red Neuronal para Reconocimiento de Elementos UI

## 📋 Descripción

Este proyecto integra una red neuronal de detección de objetos basada en YOLOv8 para reconocer automáticamente elementos de interfaz de usuario (UI) en imágenes y recrearlos en la pizarra colaborativa.

## 🚀 Características

- **Detección automática** de elementos UI como botones, inputs, títulos, cards, etc.
- **Generación de datos sintéticos** para entrenamiento
- **Integración completa** con la aplicación de pizarras colaborativas
- **Procesamiento en tiempo real** de imágenes subidas
- **13 tipos de elementos** detectables

### Elementos UI Detectables

1. **Button** - Botones de acción
2. **Input** - Campos de entrada de texto
3. **Title** - Títulos y encabezados
4. **Card** - Tarjetas de contenido
5. **Search** - Barras de búsqueda
6. **AppBar** - Barras de aplicación
7. **TabBar** - Barras de pestañas
8. **Checkbox** - Casillas de verificación
9. **NavigationRail** - Navegación lateral
10. **DataTable** - Tablas de datos
11. **FAB** - Botones de acción flotante
12. **Image** - Elementos de imagen
13. **Text** - Elementos de texto

## 🛠️ Instalación

### 1. Instalar Python (Windows)

**⚠️ IMPORTANTE**: Si estás en Windows y no tienes Python:

1. **Descarga Python 3.10/3.11** desde [python.org](https://www.python.org/downloads/)
2. **Durante la instalación MARCA**: ✅ "Add Python to PATH"  
3. **Instala las dependencias**:
   
   **Opción A: Automática**
   ```bash
   # Doble clic en: install_windows.bat
   ```
   
   **Opción B: Manual**
   ```bash
   pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
   pip install ultralytics opencv-python
   pip install -r requirements.txt
   ```

### 2. Dependencias de Node.js

```bash
npm install multer
```

### 3. Solución de Problemas

- 📖 **Ver**: `INSTALACION_WINDOWS.md` para guía detallada
- 🚨 **Error "python no reconocido"**: Reinstala Python con "Add to PATH"
- 🔧 **Problemas con OpenCV**: `pip install opencv-python-headless`

### 3. Estructura de archivos

Asegúrate de que tienes los siguientes archivos:

```
multi-pizarra/
├── ui_detector.py          # Red neuronal principal
├── prepare_dataset.py      # Generador de datos
├── train_model.py         # Script de entrenamiento
├── ui_dataset_config.yaml # Configuración del dataset
├── requirements.txt       # Dependencias Python
├── server.js             # Servidor actualizado
├── public/script.js      # Frontend actualizado
└── views/proyecto.ejs    # Vista actualizada
```

## 🎯 Uso Rápido

### 1. Generar y Entrenar el Modelo

```bash
# Opción 1: Proceso automático completo
python train_model.py

# Opción 2: Paso a paso
python train_model.py --generate-data  # Generar datos
python train_model.py --train          # Entrenar modelo
python train_model.py --evaluate       # Evaluar modelo
```

### 2. Iniciar el Servidor

```bash
npm start
```

### 3. Usar la Funcionalidad

1. **Accede** a tu proyecto en la aplicación web
2. **Haz clic** en "Cargar boceto" en la barra lateral derecha
3. **Selecciona** una imagen con elementos UI
4. **Espera** a que la IA procese la imagen
5. **Los elementos detectados** aparecerán automáticamente en tu pizarra

## 🔧 Configuración Avanzada

### Entrenar con tus propios datos

1. **Prepara tus imágenes** en formato YOLO:
   ```
   ui_dataset/
   ├── images/
   │   ├── train/
   │   ├── val/
   │   └── test/
   └── labels/
       ├── train/
       ├── val/
       └── test/
   ```

2. **Entrena el modelo**:
   ```bash
   python train_model.py --train --epochs 200 --batch 32
   ```

### Usar un modelo preentrenado

Si ya tienes un modelo entrenado (`best.pt`):

1. **Coloca el archivo** en la carpeta principal
2. **Modifica `ui_detector.py`** línea 21:
   ```python
   self.model = YOLO('best.pt')  # En lugar de crear modelo nuevo
   ```

## 🏗️ Arquitectura Técnica

### Backend (Node.js)

- **Endpoint `/procesar-imagen`**: Recibe imágenes via POST
- **Multer**: Manejo de subida de archivos
- **Child Process**: Ejecuta el script de Python
- **Escalado automático**: Ajusta coordenadas al canvas

### IA (Python)

- **YOLOv8**: Red neuronal base para detección
- **OpenCV**: Procesamiento de imágenes
- **Ultralytics**: Framework de entrenamiento
- **PIL**: Generación de datos sintéticos

### Frontend (JavaScript)

- **FormData**: Envío de imágenes al servidor
- **Fetch API**: Comunicación asíncrona
- **Canvas API**: Renderizado de elementos detectados
- **Socket.IO**: Sincronización en tiempo real

## 📊 Métricas del Modelo

### Configuración por defecto:
- **Imágenes de entrenamiento**: 500
- **Imágenes de validación**: 100
- **Imágenes de prueba**: 50
- **Épocas**: 100
- **Batch size**: 16
- **Tamaño de imagen**: 640x640

### Rendimiento esperado:
- **Precisión**: >85% en datos sintéticos
- **Tiempo de inferencia**: <2 segundos por imagen
- **Memoria requerida**: ~2GB RAM

## 🔍 Resolución de Problemas

### Error: "Module not found"
```bash
pip install ultralytics opencv-python pillow torch
```

### Error: "Python not found"
- Asegúrate de que Python esté en el PATH
- En Windows, prueba: `python3` en lugar de `python`

### Error: "CUDA out of memory"
- Reduce el batch size: `--batch 8`
- Usa CPU: modifica `device='cpu'` en `ui_detector.py`

### Sin detecciones en imágenes reales
- Entrena con más datos reales
- Ajusta el threshold de confianza
- Verifica que la imagen tenga elementos UI claros

## 🎨 Personalización

### Agregar nuevos tipos de elementos

1. **Modifica las clases** en `ui_detector.py`:
   ```python
   self.classes = {
       # ... elementos existentes ...
       13: 'NuevoElemento'
   }
   ```

2. **Actualiza el generador** en `prepare_dataset.py`
3. **Añade funciones de dibujo** correspondientes
4. **Regenera el dataset** y vuelve a entrenar

### Cambiar estilos de detección

Modifica las funciones `generate_*` en `prepare_dataset.py` para cambiar colores, tamaños y apariencias de los elementos generados.

## 🤝 Contribución

1. Fork el repositorio
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

## 🙋‍♂️ Soporte

Si tienes problemas o preguntas:

1. Revisa la sección de resolución de problemas
2. Verifica que todas las dependencias estén instaladas
3. Comprueba los logs del servidor para errores específicos

## 🔄 Actualizaciones Futuras

- [ ] Soporte para más tipos de elementos UI
- [ ] Mejora en precisión con datos reales
- [ ] Detección de texto dentro de elementos
- [ ] Soporte para múltiples idiomas
- [ ] Optimización de velocidad de inferencia 