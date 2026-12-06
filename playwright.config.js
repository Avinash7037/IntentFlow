import {defineConfig} from '@playwright/test';
import {existsSync} from 'node:fs';
const installed='C:/Program Files/Google/Chrome/Application/chrome.exe';
export default defineConfig({testDir:'tests/browser',workers:1,fullyParallel:false,timeout:45000,reporter:'list',
 use:{baseURL:'http://127.0.0.1:5194',viewport:{width:1440,height:1000},headless:true,launchOptions:{executablePath:process.env.CHROME_PATH||(existsSync(installed)?installed:undefined)},trace:'retain-on-failure'},
 webServer:{command:'node backend/index.js',url:'http://127.0.0.1:5194/api/health',reuseExistingServer:false,env:{PORT:'5194',DATABASE_FILE:':memory:',MONGODB_URI:'',NODE_ENV:'test',DEMO_MODE:'true',AI_PROVIDER:'demo',SERVE_BUILD:'true'}}});
