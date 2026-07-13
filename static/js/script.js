// AetherGuard JS Controller

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const uploadPlaceholder = document.getElementById('upload-placeholder');
    const uploadPreview = document.getElementById('upload-preview');
    const previewImg = document.getElementById('preview-img');
    const previewFilename = document.getElementById('preview-filename');
    const previewFilesize = document.getElementById('preview-filesize');
    const removeFileBtn = document.getElementById('remove-file-btn');
    const consoleLogs = document.getElementById('console-logs');
    const cryptoForm = document.getElementById('crypto-form');
    const keyInput = document.getElementById('key-input');
    const executeBtn = document.getElementById('execute-btn');
    
    const dirEncrypt = document.getElementById('dir-encrypt');
    const dirDecrypt = document.getElementById('dir-decrypt');
    
    // Application State
    let selectedFile = null;
    let operationDirection = 'encrypt'; // 'encrypt' or 'decrypt'
    
    // System boot log
    addLog("[SYS] Boot sequence initialized.");
    setTimeout(() => {
        addLog("[SYS] Encryption Core loaded: Spatial XOR Vectorizer.");
    }, 400);
    setTimeout(() => {
        addLog("[SYS] Ready. Drag and drop file to configure payload.");
    }, 800);

    // Helpers
    function addLog(message, type = 'sys') {
        const logLine = document.createElement('div');
        if (type === 'error') {
            logLine.className = 'text-red-neon text-glow-red font-bold';
        } else if (type === 'success') {
            logLine.className = 'text-green-neon text-glow-green font-bold';
        } else {
            logLine.className = 'text-cyan-neon/80';
        }
        logLine.innerText = message;
        consoleLogs.appendChild(logLine);
        consoleLogs.scrollTop = consoleLogs.scrollHeight;
    }

    function addLogTypewriter(message, type = 'sys', callback = null) {
        const logLine = document.createElement('div');
        if (type === 'error') {
            logLine.className = 'text-red-neon text-glow-red font-bold';
        } else if (type === 'success') {
            logLine.className = 'text-green-neon text-glow-green font-bold';
        } else {
            logLine.className = 'text-cyan-neon/80';
        }
        consoleLogs.appendChild(logLine);
        
        let i = 0;
        function type() {
            if (i < message.length) {
                logLine.innerText += message.charAt(i);
                i++;
                consoleLogs.scrollTop = consoleLogs.scrollHeight;
                setTimeout(type, 15);
            } else {
                if (callback) callback();
            }
        }
        type();
    }

    function formatBytes(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    // Toggle Directions (UI styling update only, math remains symmetric)
    dirEncrypt.addEventListener('click', () => {
        operationDirection = 'encrypt';
        dirEncrypt.className = "py-2.5 rounded text-xs font-bold border transition-all uppercase tracking-wider bg-cyan-neon/15 border-cyan-neon text-cyan-neon text-glow-cyan";
        dirDecrypt.className = "py-2.5 rounded text-xs font-bold border transition-all uppercase tracking-wider bg-transparent border-cyan-neon/20 text-gray-400 hover:text-cyan-neon hover:border-cyan-neon/50";
        executeBtn.innerText = "Execute Encryption";
        addLog("[SYS] Operation direction set to: ENCRYPT.");
    });

    dirDecrypt.addEventListener('click', () => {
        operationDirection = 'decrypt';
        dirDecrypt.className = "py-2.5 rounded text-xs font-bold border transition-all uppercase tracking-wider bg-cyan-neon/15 border-cyan-neon text-cyan-neon text-glow-cyan";
        dirEncrypt.className = "py-2.5 rounded text-xs font-bold border transition-all uppercase tracking-wider bg-transparent border-cyan-neon/20 text-gray-400 hover:text-cyan-neon hover:border-cyan-neon/50";
        executeBtn.innerText = "Execute Decryption";
        addLog("[SYS] Operation direction set to: DECRYPT.");
    });

    // File selection UI trigger
    uploadPlaceholder.addEventListener('click', (e) => {
        if (e.target.tagName !== 'INPUT') {
            fileInput.click();
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileSelect(e.target.files[0]);
        }
    });

    // Drag and Drop triggers
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.classList.remove('cyber-glass');
            dropZone.classList.add('border-glow-green');
            dropZone.style.borderColor = '#39ff14';
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.classList.add('cyber-glass');
            dropZone.classList.remove('border-glow-green');
            dropZone.style.borderColor = '';
        }, false);
    });

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            handleFileSelect(files[0]);
        }
    });

    function handleFileSelect(file) {
        // Validate MIME type
        const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
        if (!allowedTypes.includes(file.type)) {
            addLog(`[ERROR] File rejected: ${file.name}. Invalid MIME type. Only PNG/JPG supported.`, 'error');
            return;
        }

        selectedFile = file;
        
        // Show details and preview
        previewFilename.innerText = file.name;
        previewFilesize.innerText = formatBytes(file.size);
        
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            uploadPlaceholder.classList.add('hidden');
            uploadPreview.classList.remove('hidden');
            addLog(`[SYS] Payload loaded: ${file.name} (${formatBytes(file.size)})`);
        };
        reader.readAsDataURL(file);
    }

    // Reset Image Trigger
    removeFileBtn.addEventListener('click', () => {
        selectedFile = null;
        fileInput.value = '';
        previewImg.src = '';
        uploadPreview.classList.add('hidden');
        uploadPlaceholder.classList.remove('hidden');
        addLog("[SYS] Payload detached. Ready for new input.");
    });

    // Submit and Execute API calls
    cryptoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!selectedFile) {
            addLog("[CRITICAL] Operation failed: No image payload loaded. Attach a file first.", "error");
            alert("Please select or drop an image payload before executing.");
            return;
        }

        const keyVal = keyInput.value.trim();
        if (!keyVal) {
            addLog("[CRITICAL] Operation failed: Cryptographic integer key is missing.", "error");
            alert("A numerical integer key is required for spatial pixel operations.");
            return;
        }

        // Lock form inputs during execution
        executeBtn.disabled = true;
        executeBtn.classList.add('opacity-50', 'cursor-not-allowed');
        dropZone.classList.add('scanning');

        addLog(`[SYS] Initializing core engine... Method: ${document.querySelector('input[name="method"]:checked').value.toUpperCase()}`);
        addLog(`[SYS] Preparing spatial map matrix from image...`);

        // Create FormData payload
        const formData = new FormData();
        formData.append('image', selectedFile);
        formData.append('key', keyVal);
        formData.append('method', document.querySelector('input[name="method"]:checked').value);

        // Fetch execution
        const startTime = performance.now();
        fetch('/encrypt', {
            method: 'POST',
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                // If not successful, response contains JSON error details
                return response.json().then(errData => {
                    throw new Error(errData.error || 'Server crypt failed');
                });
            }
            return response.blob(); // Success returns file data stream
        })
        .then(blob => {
            const duration = (performance.now() - startTime).toFixed(1);
            addLog(`[SYS] Matrix XOR operations executed in ${duration}ms.`);
            
            // Build down-stream trigger URL
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            
            // Output name construction
            const fileParts = selectedFile.name.split('.');
            const ext = 'png'; // Lossless PNG force download
            const baseName = fileParts.slice(0, -1).join('.');
            const actionSuffix = operationDirection === 'encrypt' ? '_encrypted' : '_decrypted';
            a.download = `${baseName}${actionSuffix}.${ext}`;
            
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            // Release styles & trigger typewriter success message
            dropZone.classList.remove('scanning');
            executeBtn.disabled = false;
            executeBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            
            const successMsg = operationDirection === 'encrypt' 
                ? `[SUCCESS] Spatial Payload Secured & Downloaded.` 
                : `[SUCCESS] Spatial Payload Restored & Downloaded.`;
            addLogTypewriter(successMsg, 'success');
        })
        .catch(err => {
            addLog(`[CRITICAL] Processing failure: ${err.message}`, 'error');
            dropZone.classList.remove('scanning');
            executeBtn.disabled = false;
            executeBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            alert(`Process Error: ${err.message}`);
        });
    });
});
