import test from 'node:test';
import assert from 'node:assert/strict';
import {validate,validResult,summarize} from '../api/summarize.js';
test('rejects empty and oversized input',()=>{for(const t of ['', '   ', null, 'a'.repeat(30001)])assert.equal(validate(t),false);assert.equal(validate('Встреча'),true);});
test('accepts tasks without invented deadlines',()=>assert.ok(validResult({summary:'Релиз в пятницу',tasks:[{description:'Макет',owner:'Аня',deadline:null}]})));
test('accepts no tasks',()=>assert.ok(validResult({summary:'Обсудили погоду',tasks:[]})));
test('rejects malformed result',()=>assert.ok(!validResult({summary:'Итоги',tasks:[{description:'Задача'}]})));
test('empty input never calls upstream',async()=>{const [status]=await summarize(' ',()=>{throw Error('Unexpected request')});assert.equal(status,400);});
test('upstream success and failure',async()=>{const old=process.env.OPENAI_API_KEY;process.env.OPENAI_API_KEY='test-placeholder';try{const expected={summary:'Релиз в пятницу',tasks:[{description:'Макет',owner:'Аня',deadline:null}]};const [status,result]=await summarize('Текст',async()=>({ok:true,json:async()=>({choices:[{message:{content:JSON.stringify(expected)}}]})}));assert.equal(status,200);assert.deepEqual(result,expected);assert.equal((await summarize('Текст',async()=>({ok:false,status:429})))[0],429);assert.equal((await summarize('Текст',async()=>{throw Error('network')}))[0],502);}finally{if(old===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=old;}});
