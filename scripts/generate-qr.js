const QRCode = require('qrcode');
const path = require('path');

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

async function main() {
  const targets = [
    ['home', `${appUrl}/`],
    ['upload', `${appUrl}/upload`],
    ['gallery', `${appUrl}/gallery`],
  ];

  for (const [name, url] of targets) {
    await QRCode.toFile(path.join(__dirname, '..', `public`, `${name}-qr.png`), url, {
      width: 1200,
      margin: 3,
      errorCorrectionLevel: 'H',
      color: { dark: '#38262D', light: '#FBF7F0' },
    });
    console.log(`Created public/${name}-qr.png -> ${url}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
