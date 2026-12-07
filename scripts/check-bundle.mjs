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
  "bm8gZXMgdW4gcHLDqXN0YW1v",
  "cGFzc1RocmVzaG9sZA==",
  "VE9ETzogw610ZW0=",
  "c2VzaW9uZXMgZ3JhYmFkYXM=",
  "UmV1bmlvbmVzIHNlbWFuYWxlcw==",
  "cmV1bmlvbmVzIHNlbWFuYWxlcw==",
  "Z3J1cG8gcHJpdmFkbw==",
  "VmF1bHQgZGUgSGFja3M=",
  "dmF1bHQgZGUgaGFja3M=",
  "Y29waWFyIHkgcGVnYXI=",
  "cHJlZ3VudGFzIHkgcmVzcHVlc3Rhcw==",
  "QWN0dWFsaXphY2lvbmVzIGRlIEludGVsaWdlbmNpYTE4MA==",
  "cmVndWxhckFtb3VudA==",
  "YWJyaXIsIGRlc2N1YnJpciwgdmlzdWFsaXphciwgcHJlc2VudGFy",
  "WyJhYnJpciIsImRlc2N1YnJpciIsInZpc3VhbGl6YXIiLCJwcmVzZW50YXIiLCJ2YWxvci1wcmVjaW8iLCJjZXJyYXIiXQ==",
  "WyJhYnJpciIsICJkZXNjdWJyaXIiLCAidmlzdWFsaXphciIsICJwcmVzZW50YXIiLCAidmFsb3ItcHJlY2lvIiwgImNlcnJhciJd",
  "QWNjZXNvIGEgbGFzIHNlc2lvbmVzIGdyYWJhZGFzIHBhcmEgZXN0cnVjdHVyYXIgc3UgZW1wcmVzYSB1c2FuZG8gSUE=",
  "UmV1bmlvbmVzIHNlbWFuYWxlcyAodmlydHVhbGVzKQ==",
  "Rm9ybWFyIHBhcnRlIGRlIHVuIGdydXBvIHByaXZhZG8=",
  "VW5hIHJldW5pw7NuIG1lbnN1YWwgdmlydHVhbCBjb24gTXIuIFJhw7ps",
  "UGxhbnRpbGxhcyBjcmVhZGFzIHBhcmEgY29waWFyIHkgcGVnYXI=",
  "U2VzaW9uZXMgZGUgcHJlZ3VudGFzIHkgcmVzcHVlc3Rhcw==",
  "QWNjZXNvIGFsIFZhdWx0IGRlIEhhY2tz",
  "JDUuMDAw",
  "JDIuNTAw",
  "JDE5Nw==",
  "JDIwMA=="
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
