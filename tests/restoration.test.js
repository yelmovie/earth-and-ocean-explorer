import test from 'node:test';import assert from 'node:assert/strict';
import {freshState,normalize} from '../src/state.js';
test('normalization removes cosmetic claims without learning proof',()=>{const s=freshState();s.restoration={1:[0,1,2]};assert.deepEqual(normalize(s).restoration,{});delete s.restoration;assert.deepEqual(normalize(s).restoration,{});});
