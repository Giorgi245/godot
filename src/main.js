import {boot,debug} from './game.js';window.__imperium=debug;boot().catch(e=>{document.getElementById('load').textContent='Error: '+e.message;throw e});
