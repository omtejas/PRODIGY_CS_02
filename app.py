import os
import sys
import io
import socket
import threading
import numpy as np
from flask import Flask, request, jsonify, render_template, send_file
from PIL import Image
import webview

# Initialize Flask app
# Determine the path for static and template folders to support PyInstaller packaging
if getattr(sys, 'frozen', False):
    # Running in a PyInstaller bundle
    template_folder = os.path.join(sys._MEIPASS, 'templates')
    static_folder = os.path.join(sys._MEIPASS, 'static')
    app = Flask(__name__, template_folder=template_folder, static_folder=static_folder)
else:
    # Running in a normal Python environment
    app = Flask(__name__)

# Helper to find a free local TCP port
def get_free_port():
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.bind(('127.0.0.1', 0))
    port = s.getsockname()[1]
    s.close()
    return port

# Core Cryptographic Logic using NumPy
def encrypt_decrypt_image(img, key, method='generator'):
    """
    Applies spatial pixel manipulation on an image using an integer key.
    Supports two methods:
      1. 'generator' (Default): Seeds a PRNG with the key to create a full-image random XOR mask.
         This completely destroys spatial structural details, providing high-entropy encryption.
      2. 'flat': Splices the integer key into R, G, B bytes and applies a constant XOR.
         This maintains relative contrasts while shifting color spectrums.
    """
    img_array = np.array(img).copy()
    
    # 3D Array (RGB or RGBA)
    if len(img_array.shape) == 3:
        h, w, c = img_array.shape
        # Only encrypt color channels (RGB), leaving Alpha channel (c=4) intact to preserve transparency
        channels_to_encrypt = min(c, 3)
        
        if method == 'generator':
            # Seed NumPy generator with key
            seed = int(key) & 0xFFFFFFFF
            rng = np.random.default_rng(seed)
            # Create a pseudo-random mask of matching shape
            mask = rng.integers(0, 256, size=(h, w, channels_to_encrypt), dtype=np.uint8)
            img_array[:, :, :channels_to_encrypt] ^= mask
        else:
            # Shift bits of key into Red, Green, and Blue bytes
            key_r = (key >> 16) & 0xFF
            key_g = (key >> 8) & 0xFF
            key_b = key & 0xFF
            
            img_array[:, :, 0] ^= key_r
            if channels_to_encrypt > 1:
                img_array[:, :, 1] ^= key_g
            if channels_to_encrypt > 2:
                img_array[:, :, 2] ^= key_b
                
    # 2D Array (Grayscale)
    elif len(img_array.shape) == 2:
        h, w = img_array.shape
        if method == 'generator':
            seed = int(key) & 0xFFFFFFFF
            rng = np.random.default_rng(seed)
            mask = rng.integers(0, 256, size=(h, w), dtype=np.uint8)
            img_array ^= mask
        else:
            key_byte = key & 0xFF
            img_array ^= key_byte
            
    return Image.fromarray(img_array)

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/encrypt', methods=['POST'])
def encrypt_route():
    try:
        # Check if file was uploaded
        if 'image' not in request.files:
            return jsonify({'success': False, 'error': 'No image file uploaded'}), 400
            
        file = request.files['image']
        if file.filename == '':
            return jsonify({'success': False, 'error': 'Empty file selected'}), 400
            
        # Get and validate encryption key
        key_str = request.form.get('key')
        if not key_str:
            return jsonify({'success': False, 'error': 'Encryption key is required'}), 400
            
        try:
            key = int(key_str)
        except ValueError:
            return jsonify({'success': False, 'error': 'Key must be a valid integer'}), 400
            
        # Get method: default is 'generator'
        method = request.form.get('method', 'generator')
        if method not in ['generator', 'flat']:
            method = 'generator'
            
        # Read image using Pillow
        try:
            img = Image.open(file.stream)
        except Exception:
            return jsonify({'success': False, 'error': 'Invalid image format. Supported formats: PNG, JPG, JPEG'}), 400
            
        # Perform image manipulation
        processed_img = encrypt_decrypt_image(img, key, method)
        
        # Save processed image to an in-memory BytesIO buffer as PNG (Lossless)
        output_buffer = io.BytesIO()
        processed_img.save(output_buffer, format='PNG')
        output_buffer.seek(0)
        
        # Build clean filename
        original_filename = file.filename
        name_part, _ = os.path.splitext(original_filename)
        output_filename = f"{name_part}_processed.png"
        
        return send_file(
            output_buffer,
            mimetype='image/png',
            as_attachment=True,
            download_name=output_filename
        )
        
    except Exception as e:
        return jsonify({'success': False, 'error': f"Internal server error: {str(e)}"}), 500

def start_server(port):
    app.run(host='127.0.0.1', port=port, debug=False, threaded=True)

if __name__ == '__main__':
    port = get_free_port()
    
    # Start Flask server as a background daemon thread
    server_thread = threading.Thread(target=start_server, args=(port,))
    server_thread.daemon = True
    server_thread.start()
    
    # Create pywebview browser window
    webview.create_window(
        title="AetherGuard - Pixel Cryptography Engine",
        url=f"http://127.0.0.1:{port}",
        width=1024,
        height=768,
        min_size=(900, 700),
        resizable=True
    )
    
    # Run the window main loop
    webview.start()
