// Dear Lumen, a connected pen script drawn for the short strip of enamel
// above the handle. All coordinates are in the mounted type's own space.
const letters = [
 // D
 'M11 35 C-6 5 69 -8 72 22 C76 50 28 75 9 59 C-2 50 14 42 28 47',
 'M45 11 C35 21 32 45 16 57',
 // e
 'M64 51 C81 49 93 29 81 33 C70 36 60 61 75 61 Q85 62 99 45',
 // a
 'M119 37 C116 24 94 39 94 56 C95 70 114 50 121 34 C114 48 106 75 130 51',
 // r
 'M130 51 Q142 33 138 30 Q131 28 132 40 Q134 44 150 35 Q132 69 165 54',
 // L
 'M172 39 C187 50 221 23 217 8 C214 -5 199 10 194 31 C190 52 178 67 167 61 C160 53 177 52 188 57 Q214 72 230 64',
 // u
 'M231 34 C208 76 234 62 249 34 C230 74 248 62 261 43',
 // m
 'M261 43 L267 33 L255 60 C262 44 282 21 280 40 L272 60 C284 38 306 19 294 47 Q284 74 312 46',
 // e
 'M310 50 C328 46 336 27 323 33 C313 38 303 62 318 61 Q330 61 349 33',
 // n
 'M349 33 L337 60 C349 38 371 19 359 46 Q345 77 386 45'
].map(d=>new Path2D(d));
// Extra pressure on descending strokes.
const shading = [
 'M43 13 C34 23 31 44 20 53',
 'M66 13 C78 28 60 51 38 58',
 'M75 38 Q66 49 69 56',
 'M105 37 Q92 48 96 58 M119 38 Q111 54 114 58',
 'M148 38 Q140 53 144 58',
 'M209 6 C198 12 196 41 182 55',
 'M231 35 Q220 53 223 58 M248 36 Q239 54 240 58',
 'M266 35 L256 59 M279 40 L273 59 M296 37 Q290 53 291 57',
 'M318 38 Q309 49 312 56',
 'M348 35 L338 59 M361 37 Q355 52 356 57'
].map(d=>new Path2D(d));
export function engrave(c){
 c.save();c.translate(334,598);c.scale(.48,.50);c.translate(-201,-34);
 c.lineCap='round';c.lineJoin='round';
 const foil=c.createLinearGradient(0,7,0,67);
 for (const [k,color] of [[0,'#ffeec8'],[.36,'#efb269'],[.51,'#fff2cc'],[.72,'#ffedc4'],[1,'#dea15a']])foil.addColorStop(k,color);
 function ink(colour,extra){
  c.strokeStyle=colour;
  c.save();
  for(let i=0;i<letters.length;i++){
   if(i===5)c.translate(12,0);
   c.lineWidth=4.25+extra;c.stroke(letters[i]);
   c.lineWidth=6.85+extra;c.stroke(shading[i])
  }
  c.restore();
 }
 c.save();c.translate(0,2.9);ink('#120718',1.6);c.restore();
 ink(foil,0);
 c.restore();
}
