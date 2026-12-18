import assert from "node:assert/strict";
import {test} from "node:test";
import {parseDirectory} from "../apps/xyz/src/pages/directoryData.ts";
const valid={domain:"zuzify.xyz",title:"Zuzify",category:"owned"};
test("retains valid entries alongside missing or incomplete rows",()=>{
 assert.deepEqual(parseDirectory({sites:[null,{},valid,{domain:"missing",title:12}]}),[valid]);
});
test("normalizes duplicates and retains the owned listing",()=>{
 assert.deepEqual(parseDirectory({sites:[{...valid,category:"hosted"},{...valid,domain:" ZUZIFY.XYZ "}]}),[valid]);
});
test("distinguishes genuinely empty from invalid data",()=>{
 assert.deepEqual(parseDirectory({sites:[]}),[]);
 for(const value of [null,{sites:{}},{sites:[null]}])assert.throws(()=>parseDirectory(value),/Invalid directory/);
});
