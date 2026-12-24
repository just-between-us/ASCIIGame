const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const distDirectory = path.join(projectRoot, 'dist');

fs.rmSync(distDirectory, { recursive: true, force: true });
fs.mkdirSync(distDirectory, { recursive: true });

fs.copyFileSync(path.join(projectRoot, 'ascii-rpg.html'), path.join(distDirectory, 'index.html'));
fs.cpSync(path.join(projectRoot, 'css'), path.join(distDirectory, 'css'), { recursive: true });
fs.cpSync(path.join(projectRoot, 'js'), path.join(distDirectory, 'js'), { recursive: true });
