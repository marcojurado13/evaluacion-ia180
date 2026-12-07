import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../out");
if (!fs.existsSync(root)) {
  console.error("No está la carpeta out/. Corre npm run build primero.");
  process.exit(1);
}

const banned = [
  "Y2luY28gbWls",
  "ZG9zIG1pbCBxdWluaWVudG9z",
  "Y2llbnRvIG5vdmVudGEgeSBzaWV0ZQ==",
  "bm8gZXMgdW4gcHJlc3RhbW8=",
  "bm8gZXMgdW4gcHLDg8Kpc3RhbW8=",
  "cGFzc1RocmVzaG9sZA==",
  "VE9ETzogw4PCrXRlbQ==",
  "c2VzaW9uZXMgZ3JhYmFkYXM=",
  "UmV1bmlvbmVzIHNlbWFuYWxlcw==",
  "Z3J1cG8gcHJpdmFkbw==",
  "VmF1bHQgZGUgSGFja3M=",
  "Y29waWFyIHkgcGVnYXI=",
  "cHJlZ3VudGFzIHkgcmVzcHVlc3Rhcw==",
  "QWN0dWFsaXphY2lvbmVzIGRlIEludGVsaWdlbmNpYTE4MA==",
  "cmVndWxhckFtb3VudA==",
  "YWJyaXIsIGRlc2N1YnJpciwgdmlzdWFsaXphciwgcHJlc2VudGFy",
  "YWNjZXNvcyBhbCBEYXNoYm9hcmQ=",
  "Z3JhYmFjaW9uZXMgcG9yIGTDg8KtYQ==",
  "ZGVwZW5kZW4gaG95IHNvbG8gZGUgdXN0ZWQ=",
  "Z3VzdGFyw4PCrWEgYXByZW5kZXIgbyBoYWNlciBkaXN0aW50bw==",
  "T3JkZW5hIGxvcyBzZWlzIHBhc29z",
  "Tm8gdGVuZ28gY2FwaXRhbA==",
  "YWJyaXI=",
  "ZGVzY3Vicmly",
  "dmlzdWFsaXphcg==",
  "cHJlc2VudGFy",
  "dmFsb3ItcHJlY2lv",
  "Y2VycmFy",
  "YWJyaXI=",
  "ZGVzY3Vicmly",
  "dmlzdWFsaXphcg==",
  "cHJlc2VudGFy",
  "dmFsb3ItcHJlY2lv",
  "Y2VycmFy"
].map((value) => Buffer.from(value, "base64").toString("utf8"));

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(full);
  }
};
walk(root);

const hits = [];
for (const file of files) {
  const source = fs.readFileSync(file).toString("utf8");
  for (const phrase of banned) {
    if (source.includes(phrase)) hits.push(path.relative(root, file));
  }
}

if (hits.length) {
  console.error("La exportación incluye texto que no debe publicarse.");
  [...new Set(hits)].forEach((hit) => console.error(" - " + hit));
  process.exit(1);
}

console.log(`Bundle limpio: ${files.length} archivos en out/.`);
