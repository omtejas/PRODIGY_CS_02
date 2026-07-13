# AetherGuard: Pixel Manipulation Image Encryption Tool

An interactive, local-first hybrid desktop application representing **Task 2: Pixel Manipulation Image Encryption** for the **Prodigy InfoTech Cybersecurity Internship**.

AetherGuard combines a robust Python backend powered by **Flask**, **Pillow**, and **NumPy** with a futuristic, web-hybrid GUI rendered using **pywebview** and styled with a custom "Cyber-Glass" void aesthetic.

---

## 🔐 Cryptographic Theory: Why Bitwise XOR Works

At the core of AetherGuard is the bitwise **Exclusive OR (XOR)** operation, denoted by the mathematical operator $\oplus$ (or the programming operator `^`). 

### The Math behind XOR
The XOR operation takes two inputs (in our case, the original pixel intensity value $P$ and a key byte $K$) and returns $1$ if the inputs differ, and $0$ if they are the same:
* $0 \oplus 0 = 0$
* $0 \oplus 1 = 1$
* $1 \oplus 0 = 1$
* $1 \oplus 1 = 0$

### Symmetric Property
XOR is a **symmetric cipher**, meaning the encryption and decryption processes use the exact same mathematical formula and key. This occurs due to two fundamental algebraic properties of XOR:
1. **Self-Inverse**: Any value XORed with itself results in zero:
   $$K \oplus K = 0$$
2. **Identity**: Any value XORed with zero remains unchanged:
   $$P \oplus 0 = P$$

Therefore, if we encrypt a pixel intensity $P$ with a key $K$ to get the ciphertext $C$:
$$C = P \oplus K$$

We can decrypt $C$ back to the original value $P$ by applying the key $K$ once again:
$$C \oplus K = (P \oplus K) \oplus K = P \oplus (K \oplus K) = P \oplus 0 = P$$

### Application to Spatial Pixels
Digital images are stored as multidimensional grids. For an RGB image, each spatial location $(x, y)$ consists of three color channels: Red, Green, and Blue. Each channel holds a value between `0` and `255` represented as an 8-bit unsigned integer (`uint8`).

AetherGuard ingests the image and uses **NumPy** to map the raw pixels into a multidimensional matrix. It then performs a highly efficient, vectorized XOR operation:
1. **PRNG Mask Method (Default)**: Seeds a Pseudo-Random Number Generator (PRNG) with the user-provided integer key. This generator produces a pseudo-random noise matrix matching the exact shape of the spatial channels (RGB). When the image matrix is XORed with this noise matrix, all spatial edges and structures are fully scrambled, achieving maximum entropy (resembling a One-Time Pad).
2. **Spatial Split Method**: Splicing the key into channel-specific bytes ($K_R$, $K_G$, $K_B$) and XORing every pixel's respective channels. This shifts the colorspace while maintaining contrast boundaries.

Saving the resulting matrix as a **lossless PNG** ensures that no compression codecs (like JPEG block compression) alter the pixel values, enabling perfect mathematical recovery during decryption.

---

## 🛠️ Installation Steps

Ensure you have Python 3.8+ installed on your system.

1. **Clone or Navigate to the Directory**:
   ```bash
   cd PRODIGY_CS_02
   ```

2. **Create a Local Virtual Environment**:
   * **Linux/macOS**:
     ```bash
     python3 -m venv .venv
     source .venv/bin/activate
     ```
   * **Windows**:
     ```cmd
     python -m venv .venv
     .venv\Scripts\activate
     ```

3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

---

## 🚀 Execution Instruction

To start the hybrid desktop application locally:

```bash
python app.py
```
This launches a standalone desktop browser window pointing to the locally hosted Flask backend running on a randomly allocated, collision-free local TCP port.

---

## 📦 Packaging Instruction

You can package this entire hybrid application into a single executable using PyInstaller.

### For Windows
```cmd
pyinstaller --noconsole --onefile --add-data "templates;templates" --add-data "static;static" app.py
```

### For Linux/macOS
> [!NOTE]
> Linux and macOS platforms use a colon (`:`) separator instead of a semicolon (`;`) when passing parameters to the `--add-data` flag.

```bash
pyinstaller --noconsole --onefile --add-data "templates:templates" --add-data "static:static" app.py
```

The compiled binary will be generated inside the `dist/` directory.

---

## ⚠️ Disclaimer
This application is developed strictly for **educational and research purposes** as part of a cybersecurity academic internship. Unauthorized decryption or cryptographic tempering of images is prohibited. Use responsibly.

---

## 👨‍💻 Developer Credit
**Developed by Tejas Anil Gavade**  
*Prodigy InfoTech Cybersecurity Intern*  

Tagging: #ProdigyInfoTech
