


import google.generativeai as genai
import os
import json # Para manejar la respuesta JSON


GOOGLE_API_KEY = "AIzaSyD1gNn3pHWdWm7MhAexDXRdpmxJdOWamt0"

if GOOGLE_API_KEY is None:
    raise ValueError("La variable de entorno GOOGLE_API_KEY no está configurada.")

genai.configure(api_key=GOOGLE_API_KEY)


model = genai.GenerativeModel('models/gemma-3n-e4b-it') #models/gemini-1.5-pro

# --- 3. El Prompt Maestro (para el modelo de IA) ---
UI_ELEMENTS = [
    "Title", "Subtitle", "Heading", "Caption", "Button", "Input", "Slider",
    "Switch", "Checkbox", "Dropdown", "TextArea", "Card", "AppBar",
    "TabBar", "FAB", "Search", "NavigationRail", "DataTable"
]

def generate_ui_json(user_prompt: str) -> str:
    """
    Genera un JSON de UI basado en el prompt del usuario.

    Args:
        user_prompt: La descripción de la UI que el usuario desea.

    Returns:
        Una cadena JSON que representa la UI.
    """
    master_prompt = f"""
    Eres un generador de JSON de UI. Tu tarea es convertir una descripción de interfaz de usuario en un objeto JSON estructurado, utilizando solo los siguientes tipos de elementos UI disponibles en el sistema: {UI_ELEMENTS}.

    Para cada elemento, debes incluir un 'id' único, el 'type' del elemento, y sus propiedades relevantes como 'text', 'placeholder', 'label', 'style', 'action', 'inputType', etc. Si un elemento puede contener otros (como un Card), usa un array 'children'.

    Aquí está la descripción de la UI del usuario:
    \"\"\"
    {user_prompt}
    \"\"\"

    Por favor, responde únicamente con el JSON.
    """

    try:
        response = model.generate_content(master_prompt)
        # La respuesta puede contener texto adicional, intentar parsear solo el JSON
        json_output = response.text.strip()
        # Asegúrate de que solo sea JSON válido. A veces los modelos añaden comentarios o ```json
        if json_output.startswith("```json"):
            json_output = json_output[7:]
        if json_output.endswith("```"):
            json_output = json_output[:-3]

        # Validar que la salida sea JSON
        json.loads(json_output) # Esto lanzará un error si no es JSON válido
        return json_output
    except Exception as e:
        print(f"Error al generar JSON: {e}")
        # Aquí podrías retornar un JSON de error o manejarlo de otra manera
        return json.dumps({"error": "No se pudo generar el JSON de UI", "details": str(e)})

# --- 4. Ejemplo de uso en tu sistema (ej. una API REST) ---
from flask import Flask, request, jsonify
from flask_cors import CORS


app = Flask(__name__)
CORS(app)

@app.route('/generate_ui', methods=['POST'])
def generate_ui_endpoint():
    data = request.json
    user_prompt = data.get('prompt')

    if not user_prompt:
        return jsonify({"error": "Se requiere un 'prompt' en el cuerpo de la solicitud"}), 400

    ui_json_string = generate_ui_json(user_prompt)

    try:
        # Intentar devolver el JSON parseado si es válido
        return jsonify(json.loads(ui_json_string))
    except json.JSONDecodeError:
        # Si la respuesta del modelo no fue un JSON válido, devolverla como texto o un error
        return jsonify({"error": "El modelo no pudo generar un JSON válido", "response_text": ui_json_string}), 500


if __name__ == '__main__':
    # Para ejecutar este ejemplo, necesitas Flask instalado: pip install Flask
    # Y la clave de API configurada.
    # En un entorno de producción, usarías un servidor WSGI como Gunicorn/uWSGI
    # y configurarías el puerto y el host de forma segura.
    print("Iniciando servidor Flask en [http://127.0.0.1:5000](http://127.0.0.1:5000)")
    print("Envía solicitudes POST a /generate_ui con un JSON: {\"prompt\": \"Tu descripción aquí\"}")
    app.run(debug=True) # debug=True solo para desarrollo