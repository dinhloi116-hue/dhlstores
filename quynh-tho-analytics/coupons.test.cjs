'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {loadCoupons} = require('./coupons.cjs');
const coupon = {code:'SAMPLE_ONLY', percent:16};
test('empty list, disabled codes and Vietnam start/end boundaries', () => {
  const invalid = {valid:false};
  assert.deepEqual(loadCoupons()(coupon.code),invalid);
  assert.deepEqual(loadCoupons(JSON.stringify([{...coupon,enabled:false}]))(coupon.code),invalid);
  const run = loadCoupons(JSON.stringify([{...coupon,startAt:'2026-12-01T00:00',endAt:'2026-12-02T00:00:00+07:00'}]));
  const start = Date.parse('2026-11-30T17:00Z'), end = start+86400000;
  assert.deepEqual(run(coupon.code,start-1),invalid);
  assert.deepEqual(run(' sample_only ',start),{valid:true,...coupon,expiresAt:end});
  assert.deepEqual(run(coupon.code,end),invalid);
  assert.deepEqual(run('NO_CODE',start),invalid);
  assert.equal(run(10),null);
});
test('reject malformed rules', () => {
  for (const entry of [{code:'?'},{percent:0},{percent:101},{percent:'10'},{startAt:'2026-02-30T12:00'},{startAt:'2026-03-10T12:00',endAt:'2026-03-10T11:00'}])
    assert.throws(()=>loadCoupons(JSON.stringify([{...coupon,...entry}])));
  assert.throws(()=>loadCoupons(JSON.stringify([coupon,coupon])));
});
test('two storefronts share one POST endpoint',async t=>{
  process.env.QT_COUPONS_JSON = JSON.stringify([coupon]);
  const server = require('./server.cjs');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const endpoint = 'http://127.0.0.1:'+server.address().port+'/api/coupons';
  for (const site of ['bio','handmade']) {
    const origin = 'https://quynh-tho-'+site+'.onrender.com';
    const post = body=>fetch(endpoint,{method:'POST',headers:{origin},body});
    const r = await post(JSON.stringify({code:coupon.code,percent:99}));
    assert.equal(r.headers.get('access-control-allow-origin'), origin);
    assert.equal(r.headers.get('cache-control'),'no-store');
    assert.deepEqual(await r.json(),{...coupon,valid:true,expiresAt:null});
    assert.deepEqual(await (await post('{"code":"UNKNOWN"}')).json(),{valid:false});
    assert.equal((await post('x')).status,400);
    assert.equal((await post('x'.repeat(1500))).status,413);
  }
  assert.equal((await fetch(endpoint)).status,404);
  assert.equal((await fetch(endpoint,{method:'POST',body:'{}'})).status,403);
});
