const assert=require("node:assert/strict"),D=require("./duel.cjs"),E=require("./engine.cjs");
const seed=1234,v={x:5.6,z:4.1,power:1,bend:0},inputs=Array(5).fill(v);
assert.deepEqual(D.parse("#duelo=1234.1800"),{seed:1234,target:1800});
assert.equal(D.parse("#duelo=0.5"),null);assert.equal(D.parse("#duelo=1234.1801"),null);
assert.deepEqual(D.tally(seed,inputs,E),D.tally(seed,inputs,E));assert.deepEqual(D.tally(seed,inputs,E),{score:1800,goals:5});
assert.throws(()=>D.tally(seed,inputs.slice(1),E));assert.throws(()=>D.tally(seed,[...inputs.slice(1),{...v,power:5}],E));
assert.notEqual(D.keeper(seed,0),D.keeper(seed,1));console.log("duel tests passed");