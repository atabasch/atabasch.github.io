const path = require('path');
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: __dirname,
  use: { baseURL: 'http://localhost:8000' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Windows'ta `python`, Linux'ta (Actions) `python3`
    command: `${process.platform === 'win32' ? 'python' : 'python3'} -m http.server 8000 -d public`,
    cwd: path.join(__dirname, '..'), // depo kökü; -d yolu buna göre
    port: 8000, // url değil: kökte index.html yokken 404 sunucuyu "hazır değil" sayar
    reuseExistingServer: !process.env.CI,
  },
});
