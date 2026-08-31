const fs = require('fs');
const path = require('path');

const baseDir = __dirname;
const assetsDir = path.join(baseDir, 'assets');
const audioDir = path.join(assetsDir, 'audio');
const galleryDir = path.join(assetsDir, 'gallery');

if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });
if (!fs.existsSync(audioDir)) fs.mkdirSync(audioDir, { recursive: true });
if (!fs.existsSync(galleryDir)) fs.mkdirSync(galleryDir, { recursive: true });

function generateWavBuffer(freq = 440, durationSec = 5, sampleRate = 22050) {
  const numSamples = sampleRate * durationSec;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);

  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const env = Math.sin(Math.PI * (i / numSamples));
    const currentFreq = freq * (1 + 0.25 * Math.sin(2 * Math.PI * 1.5 * t));
    const sample = Math.sin(2 * Math.PI * currentFreq * t) * 0.3 * env;
    const intSample = Math.floor(sample * 32767);
    buffer.writeInt16LE(intSample, 44 + i * 2);
  }

  return buffer;
}

if (!fs.existsSync(path.join(audioDir, 'track1.mp3'))) fs.writeFileSync(path.join(audioDir, 'track1.mp3'), generateWavBuffer(523.25, 6));
if (!fs.existsSync(path.join(audioDir, 'track2.mp3'))) fs.writeFileSync(path.join(audioDir, 'track2.mp3'), generateWavBuffer(659.25, 6));
if (!fs.existsSync(path.join(audioDir, 'track3.mp3'))) fs.writeFileSync(path.join(audioDir, 'track3.mp3'), generateWavBuffer(783.99, 6));
if (!fs.existsSync(path.join(audioDir, 'track4.mp3'))) fs.writeFileSync(path.join(audioDir, 'track4.mp3'), generateWavBuffer(880.00, 6));

// Generate SVG gallery image mockups
function createGallerySvg(title, subtitle, color1 = '#1db954', color2 = '#181818') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${color2};stop-opacity:1" />
      <stop offset="100%" style="stop-color:#0d0d0d;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="600" height="400" rx="16" fill="url(#bgGrad)" stroke="${color1}" stroke-width="2" stroke-opacity="0.4"/>
  <circle cx="500" cy="80" r="120" fill="${color1}" fill-opacity="0.1" />
  <rect x="40" y="40" width="520" height="40" rx="8" fill="#242424" />
  <circle cx="65" cy="60" r="6" fill="#ff5f56" />
  <circle cx="85" cy="60" r="6" fill="#ffbd2e" />
  <circle cx="105" cy="60" r="6" fill="#27c93f" />
  <text x="300" y="65" font-family="Segoe UI, sans-serif" font-size="14" fill="#b3b3b3" text-anchor="middle">${title}</text>
  <rect x="40" y="100" width="520" height="260" rx="12" fill="#181818" stroke="#333" stroke-width="1" />
  <text x="300" y="220" font-family="Segoe UI, sans-serif" font-size="22" font-weight="bold" fill="${color1}" text-anchor="middle">${title}</text>
  <text x="300" y="255" font-family="Segoe UI, sans-serif" font-size="14" fill="#b3b3b3" text-anchor="middle">${subtitle}</text>
</svg>`;
}

const galleryFiles = [
  { name: 'onedrop_1.svg', title: 'OneDrop - Donor Dashboard', sub: 'Blood Group & Location Search UI', c1: '#e63946' },
  { name: 'onedrop_2.svg', title: 'OneDrop - QR Code & PDF Export', sub: 'Donor Identification & Verification', c1: '#1db954' },
  { name: 'onedrop_3.svg', title: 'OneDrop - Firebase Auth', sub: 'Cloud Firestore Database Architecture', c1: '#3d91ff' },
  { name: 'robot_1.svg', title: 'IoT Spider Robot - Quad Gait', sub: '12 Servo Motor Coordination', c1: '#1db954' },
  { name: 'robot_2.svg', title: 'Arduino Nano Controller', sub: 'Embedded C/C++ Circuit Connections', c1: '#ffbd2e' },
  { name: 'robot_3.svg', title: 'Robotics Hardware Assembly', sub: 'Servo Kinematics & Walking Engine', c1: '#70e0d0' },
  { name: 'hospital_1.svg', title: 'City Care Hospital - Homepage', sub: 'Responsive Layout & Emergency Booking', c1: '#3d91ff' },
  { name: 'hospital_2.svg', title: 'City Care - Services & Doctors', sub: 'Department Showcase & Schedule', c1: '#1db954' },
  { name: 'hospital_3.svg', title: 'City Care - Mobile View', sub: 'Cross-Device Responsive Design', c1: '#e63946' },
  { name: 'love_1.svg', title: 'Love Calculator - Web UI', sub: 'Interactive JavaScript Engine', c1: '#ff4b72' },
  { name: 'love_2.svg', title: 'Dynamic Result Generator', sub: 'DOM Event Handlers & Calculation', c1: '#1db954' },
  { name: 'love_3.svg', title: 'GitHub Pages Deployment', sub: 'aadi-iii.github.io/Love-Calculator', c1: '#70e0d0' }
];

galleryFiles.forEach(g => {
  fs.writeFileSync(path.join(galleryDir, g.name), createGallerySvg(g.title, g.sub, g.c1));
});
console.log('Gallery SVG mockups created.');

// PDF Resume Document Generator
function generatePdfBuffer() {
  const content = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 750 >>
stream
BT
/F1 20 Tf
50 740 Td
(ADITYA SHARMA - RESUME) Tj
0 -26 Td
/F1 11 Tf
(Location: Ghaziabad, UP | Phone: 7838376187 | Email: adityasharma59444@gmail.com) Tj
0 -16 Td
(GitHub: github.com/aadi-iii | LinkedIn: linkedin.com/in/aditya-sharma-624177355) Tj
0 -24 Td
/F1 13 Tf
(EDUCATION) Tj
0 -16 Td
/F1 10 Tf
(Diploma in Computer Science & Engineering - Amity University, Greater Noida (2024 - 2027) | CGPA: 7.85/10) Tj
0 -24 Td
/F1 13 Tf
(TECHNICAL SKILLS) Tj
0 -16 Td
/F1 10 Tf
(Languages: Java, Python, C, JavaScript) Tj
0 -14 Td
(Web & Cloud: HTML, CSS, JS, Firebase Auth, Cloud Firestore, Responsive Design) Tj
0 -14 Td
(IoT & Robotics: Arduino Nano, 12 Servo Motor Control, Embedded Programming, Hardware Integration) Tj
0 -14 Td
(Tools: GitHub, GitHub Pages, Custom Domain Deployment, DSA Fundamentals) Tj
0 -24 Td
/F1 13 Tf
(PROJECTS) Tj
0 -16 Td
/F1 10 Tf
(1. OneDrop - Full-Stack Blood Donation Platform (1drop4u.online)) Tj
0 -14 Td
(2. IoT Spider Robot - 12 Servo Motor Quad Robotics System using Arduino Nano) Tj
0 -14 Td
(3. City Care Hospital - Responsive Frontend Application) Tj
0 -14 Td
(4. Love Calculator - Interactive Web Application) Tj
0 -24 Td
/F1 13 Tf
(CERTIFICATIONS & SIMULATIONS) Tj
0 -16 Td
/F1 10 Tf
(Claude Anthropic API | Adobe Design AI | Deloitte Cyber Job Sim | NASSCOM Digital 101 | GFG Workshop | AWS Solutions Architecture) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000244 00000 n 
0000001045 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
1114
%%EOF`;
  return Buffer.from(content, 'utf-8');
}

fs.writeFileSync(path.join(baseDir, 'Aditya_Sharma_Resume.pdf'), generatePdfBuffer());
console.log('PDF resume updated.');
