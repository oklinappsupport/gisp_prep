import test from 'node:test';
import assert from 'node:assert/strict';
import {KSAS,officialGuide} from '../dist/ksa.js';
import {questions} from '../dist/bank.js';
test('every KSA links to its GISCI official study guide page; 42 have an official sample question',()=>{
 const pages={1:'Conceptual-Foundations',2:'Geospatial-Data-Fundamentals',3:'Cartography-and-Visualization',4:'Data-Acquisition',5:'Data-Manipulation',6:'Analytical-Methods',7:'Database-Design-and-Management',8:'Application-Development',9:'Systems-Design-and-Management',10:'Professional-Practice'};
 let samples=0;
 for(const [code] of KSAS){const g=officialGuide(code),d=Math.floor(Number(code)/100);
  assert.ok(g.url.startsWith(`https://www.gisci.org/Study-Guide/${pages[d]}`),code);if(g.hasSample)samples++;}
 assert.equal(samples,42);
 assert.equal(officialGuide('403').url,'https://www.gisci.org/Study-Guide/Data-Acquisition#anchorfour');
 assert.equal(officialGuide('1003').url,'https://www.gisci.org/Study-Guide/Professional-Practice#anchortwo');
 assert.equal(officialGuide('1002').hasSection,false);
 assert.ok(questions.every(q=>officialGuide(q.ksa)),'every bank question has a guide link');
});
