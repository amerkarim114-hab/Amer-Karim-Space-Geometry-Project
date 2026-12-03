const M=require('./mathcore.js');const assert=require('assert');
const pl=M.plane3([0,0,0],[4,0,1],[0,3,1]);assert(Math.abs(M.distPointPlane([1,1,6],pl)-M.norm(pl.n)**-1*Math.abs(M.dot(pl.n,[1,1,6])-pl.d))<1e-9);
assert(Math.abs(M.angleBetween([1,0,0],[0,1,0])-90)<1e-9);
console.log('SPACE OK');
