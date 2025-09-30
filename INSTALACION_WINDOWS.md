# 🪟 Guía de Instalación para Windows

## ✅ Instalación Rápida (Automática)

### Opción 1: Script Automático
1. **Instala Python primero** desde [python.org](https://www.python.org/downloads/)
   - ⚠️ **IMPORTANTE**: Marca "Add Python to PATH"
2. **Ejecuta el instalador**: Doble clic en `install_windows.bat`

## 🔧 Instalación Manual (Paso a Paso)

### Paso 1: Instalar Python

1. **Descarga Python 3.10 o 3.11**:
   - Ve a: https://www.python.org/downloads/
   - Descarga "Windows installer (64-bit)"

2. **Durante la instalación**:
   ```
   ✅ Add Python 3.x to PATH
   ✅ Install pip
   ✅ Install for all users (opcional)
   ```

3. **Verificar instalación**:
   ```cmd
   python --version
   pip --version
   ```

### Paso 2: Instalar Dependencias

**Opción A: Instalación por partes (Recomendado)**
```cmd
# 1. Actualizar pip
python -m pip install --upgrade pip

# 2. Instalar PyTorch (CPU)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu

# 3. Instalar OpenCV
pip install opencv-python

# 4. Instalar Ultralytics
pip install ultralytics

# 5. Instalar resto de dependencias
pip install pillow numpy scipy matplotlib pandas pyyaml tqdm seaborn
```

**Opción B: Desde requirements.txt actualizado**
```cmd
pip install -r requirements.txt
```

### Paso 3: Verificar Instalación
```cmd
python test_ia.py
```

## 🚨 Problemas Comunes y Soluciones

### ❌ "python no reconocido como comando"
**Solución**: Python no está en PATH
1. Reinstala Python marcando "Add to PATH"
2. O agrega manualmente:
   - Variables de entorno → PATH → Agregar: `C:\Users\[TuUsuario]\AppData\Local\Programs\Python\Python311`

### ❌ "Microsoft Visual C++ 14.0 is required"
**Solución**: Instalar Build Tools
1. Descarga: [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)
2. Instala "C++ build tools"

**Alternativa**: Usar wheels precompilados:
```cmd
pip install --only-binary=all opencv-python
```

### ❌ "No module named cv2"
**Soluciones**:
```cmd
# Opción 1: Reinstalar
pip uninstall opencv-python
pip install opencv-python

# Opción 2: Versión específica
pip install opencv-python==4.8.0.76

# Opción 3: Sin contribuciones
pip install opencv-python-headless
```

### ❌ "torch no disponible"
**Solución**: Instalar desde index oficial:
```cmd
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
```

### ❌ Problemas con Ultralytics
**Solución**: Instalación secuencial:
```cmd
pip install torch torchvision
pip install opencv-python
pip install ultralytics
```

### ❌ "Permission denied" o "Access denied"
**Soluciones**:
```cmd
# Opción 1: Instalar para usuario actual
pip install --user [paquete]

# Opción 2: Ejecutar como administrador
# Click derecho en CMD → "Ejecutar como administrador"

# Opción 3: Usar virtual environment
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

## 🌐 Instalación con Entorno Virtual (Recomendado)

```cmd
# 1. Crear entorno virtual
python -m venv venv_ia

# 2. Activar entorno
venv_ia\Scripts\activate

# 3. Actualizar pip
python -m pip install --upgrade pip

# 4. Instalar dependencias
pip install -r requirements.txt

# 5. Para desactivar (cuando termines)
deactivate
```

## ⚡ Instalación Mínima (Solo lo esencial)

Si tienes problemas con la instalación completa:

```cmd
# Solo lo necesario para funcionar
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install ultralytics
pip install opencv-python
pip install pillow
```

## 🧪 Verificar que Todo Funciona

```cmd
# Probar importaciones básicas
python -c "import torch; print('PyTorch OK')"
python -c "import cv2; print('OpenCV OK')"
python -c "from ultralytics import YOLO; print('YOLO OK')"

# Ejecutar pruebas completas
python test_ia.py
```

## 📞 Si Nada Funciona

1. **Reinstala Python completamente**:
   - Desinstala Python actual
   - Descarga Python 3.10.11 (versión estable)
   - Instala marcando "Add to PATH"

2. **Usa Anaconda/Miniconda**:
   ```cmd
   conda create -n ui_detector python=3.10
   conda activate ui_detector
   conda install pytorch torchvision cpuonly -c pytorch
   pip install ultralytics opencv-python
   ```

3. **Contacta para ayuda**:
   - Ejecuta: `python --version` y `pip --version`
   - Comparte el error exacto que obtienes

---

💡 **Tip**: En Windows, a veces es necesario reiniciar el terminal/CMD después de instalar Python para que reconozca los comandos. 