const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = __dirname;
const deployDir = path.join(rootDir, 'deploy');

// Clean up
if (fs.existsSync(deployDir)) {
  fs.rmSync(deployDir, { recursive: true, force: true });
}
fs.mkdirSync(deployDir);

// 1. Copy client build to public_html
const publicHtmlDir = path.join(deployDir, 'public_html');
fs.mkdirSync(publicHtmlDir);
const clientDist = path.join(rootDir, 'client', 'dist');
if (fs.existsSync(clientDist)) {
  fs.cpSync(clientDist, publicHtmlDir, { recursive: true });
}

// 2. Copy admin build to public_html/admin
const adminDist = path.join(rootDir, 'admin', 'dist');
if (fs.existsSync(adminDist)) {
  const adminPublicDir = path.join(publicHtmlDir, 'admin');
  fs.mkdirSync(adminPublicDir, { recursive: true });
  fs.cpSync(adminDist, adminPublicDir, { recursive: true });

  // Admin SPA Fallback .htaccess
  const adminHtaccess = `<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /admin/
  RewriteRule ^index\\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /admin/index.html [L]
</IfModule>`;
  fs.writeFileSync(path.join(adminPublicDir, '.htaccess'), adminHtaccess);
}

// 3. Create root .htaccess in public_html
const htaccessContent = `<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # Proxy /api/ requests to local Node.js server (port 5000 or 3000)
  RewriteRule ^api/(.*)$ http://127.0.0.1:5000/$1 [P,L]
  
  # Admin SPA Pass-through
  RewriteRule ^admin(/.*)?$ - [L]
  
  # Main SPA Fallback
  RewriteRule ^index\\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>`;
fs.writeFileSync(path.join(publicHtmlDir, '.htaccess'), htaccessContent);

// 4. Prepare server directory
const serverDeployDir = path.join(deployDir, 'server');
fs.cpSync(path.join(rootDir, 'server'), serverDeployDir, { recursive: true });
// Remove node_modules if it exists
if (fs.existsSync(path.join(serverDeployDir, 'node_modules'))) {
  fs.rmSync(path.join(serverDeployDir, 'node_modules'), { recursive: true, force: true });
}

console.log("Deployment folder prepared successfully.");
