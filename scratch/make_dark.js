const fs = require('fs');
let html = fs.readFileSync('scratch/test_light_login.html', 'utf8');
html = html.replace("localStorage.setItem('skillbridge-theme', 'light');", "localStorage.setItem('skillbridge-theme', 'dark');");
fs.writeFileSync('scratch/test_dark_login.html', html);
