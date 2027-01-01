// 2.7.2 regressions: RT-04 (ambiguous JSON) and RT-05 (Merkle paths) in the WASM core, and the
// package contents that the npm 2.7.1 release left out.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const wasm = require('../wasm/mgc_wasm.js');

const sha = (...parts) => crypto.createHash('sha256').update(Buffer.concat(parts)).digest();

describe('2.7.2 WASM core', () => {
  it('refuses JSON that two different readers could understand differently', () => {
    for (const bad of ['{"a":1,"a":2}', '{"x":{"a":1,"a":1}}', '9007199254740993', '{"a":-9007199254740992}', '{"a":18446744073709551617}']) {
      assert.throws(() => wasm.canonicalize_json(bad), undefined, bad);
    }
  });

  it('still canonicalizes ordinary JSON', () => {
    assert.equal(wasm.canonicalize_json('{"b":1.5,"a":[1e2,null,true]}'), '{"a":[100,null,true],"b":1.5}');
    assert.equal(wasm.canonicalize_json('9007199254740991'), '9007199254740991');
  });

  it('checks Merkle paths with RFC 9162 node hashing', () => {
    const a = sha(Buffer.from('a'));
    const b = sha(Buffer.from('b'));
    const root = sha(Buffer.from([1]), a, b).toString('hex');
    const step = (isLeft) => JSON.stringify([{ hash: b.toString('hex'), is_left: isLeft }]);
    assert.equal(wasm.verify_merkle_proof(a.toString('hex'), root, step(false)), true);
    assert.equal(wasm.verify_merkle_proof(a.toString('hex'), root, step(true)), false);
  });

  it('rejects an empty path and the old unprefixed hashing', () => {
    const a = sha(Buffer.from('a')).toString('hex');
    const b = sha(Buffer.from('b')).toString('hex');
    assert.equal(wasm.verify_merkle_proof(a, a, '[]'), false);
    const old = sha(Buffer.from(a + b)).toString('hex');
    assert.equal(wasm.verify_merkle_proof(a, old, JSON.stringify([{ hash: b, is_left: false }])), false);
  });
});

describe('2.7.2 package contents', () => {
  const root = path.join(__dirname, '..');
  const pkg = require('../package.json');

  it('resolves every declared export to a file', () => {
    for (const target of Object.values(pkg.exports)) {
      for (const file of typeof target === 'string' ? [target] : Object.values(target)) {
        assert.ok(fs.existsSync(path.join(root, file)), file);
      }
    }
    assert.ok(pkg.exports['./wasm']);
  });

  it('ships the hook installer and no key broker client', () => {
    assert.ok(fs.existsSync(path.join(root, 'dist', 'hookInstaller.js')));
    assert.ok(!fs.existsSync(path.join(root, 'dist', 'keybroker.js')));
  });
});
