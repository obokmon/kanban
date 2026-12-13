import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {parseDueDateInput as parse} from '../src/date-input.ts';
const now=new Date(2026,11,8);
test('compact dates, spaced arithmetic, times and calendar boundaries',()=>{
 for(const [input,expected] of [
 ['1208','2026-12-08'],['261208','2026-12-08'],['12/8','2026-12-08'],['12/8+5','2026-12-13'],['12/8 +5','2026-12-13'],['12/8 + 5','2026-12-13'],['12/10-2','2026-12-08'],['12/10 -2','2026-12-08'],['261208+5','2026-12-13'],['1208-1','2026-12-07'],['12/31+1','2027-01-01'],['1/1-1','2025-12-31'],['240228+1','2024-02-29'],['260228+1','2026-03-01'],['20261208','2026-12-08'],['2027/01/01','2027-01-01'],['2026-12-08T09:30','2026-12-08T09:30'],['12/8 +5 9:30','2026-12-13T09:30'],['','']])assert.equal(parse(input,now),expected,input);
 for(const input of ['0230','260229','1301','1200','12/8 24:00','12/8 12:60','12/8+','12/8+5abc','2612080'])assert.equal(parse(input,now),null,input);
});
test('quick entry removes complete date expression and keeps task title/category',()=>{
 const source=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');const start=source.indexOf('function parseQuick('),end=source.indexOf('\nfunction QuickBar',start);assert(end>start);
 const code=ts.transpileModule(source.slice(start,end),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
 const quick=new Function('parseDueDateInput',code+';return parseQuick;')(parse);
 for(const expression of ['1208','261208','12/8+5','12/8 +5','12/10-2']){
  const result=quick(`보고서 작성 ${expression} (유튜브) 14:00`,now);assert.equal(result.title,'보고서 작성');assert.equal(result.category,'youtube');assert.equal(result.dueDate,parse(expression,now)+'T14:00');
 }
 assert.equal(quick('보고서 내일',now).dueDate,'2026-12-09');
 assert.equal(quick('모델 A1208',now).title,'모델 A1208');
 assert.equal(quick('메모 0230',now).dueDate,'');
});
