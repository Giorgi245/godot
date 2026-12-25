// The loaded region. Other modules import these live bindings, so they always see the current one.
import {M} from './regions/kit.js';import vibianum from './regions/vibianum.js';import roma from './regions/roma.js';import capua from './regions/capua.js';import puteoli from './regions/puteoli.js';import castra from './regions/castra.js';import montes from './regions/montes.js';import villa from './regions/villa.js';import {road,field} from './regions/wild.js';import {ROOMS} from './regions/rooms.js';
export {M};export const REGIONS={vibianum,roma,capua,puteoli,castra,montes,villa};
export let R=null,SIZE=60,ARENA=null,buildings=[],props=[],trees=[],places=[];
export function setRegion(id,o={}){R=id==='road'?road(o.seed,o.theme):id==='field'?field(o.seed,o.siege):ROOMS[id]?ROOMS[id]():REGIONS[id]();SIZE=R.size;ARENA=R.arena||null;buildings=R.buildings;props=R.props;trees=R.trees;places=R.places;return R}
export const matAt=(x,y)=>R.mat(x,y);
