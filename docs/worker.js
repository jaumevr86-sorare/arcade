// Fil de càlcul: tria les alineacions sense aturar la pantalla
"use strict";
importScripts("engine.js" + self.location.search);
let E;
onmessage = ({ data: m }) => { if (m.squad) E = self.Arcade.engine(m.squad); else postMessage({ key: m.key, r: E.plan(m.q) }); };
