'use strict';
const clamp=(v,l=0,h=100)=>Math.max(l,Math.min(h,v)), sum=a=>a.reduce((x,y)=>x+y,0);
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
