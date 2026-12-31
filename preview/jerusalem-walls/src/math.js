'use strict';
const clamp=(v,l=0,h=100)=>Math.max(l,Math.min(h,v)), sum=a=>a.reduce((x,y)=>x+y,0);
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}

// World units per stride, shared by footsteps, sandals and a loaded gait.
const sandalCycle=a=>a.age<14?25:a.age>55?30:a.pack?30:36;
const blowCycle=(time,id=0)=>time*(.92+.045*(id%4))+id*.379;

