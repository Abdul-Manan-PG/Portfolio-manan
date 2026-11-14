async function check() {
  const res = await fetch("http://localhost:3000");
  const html = await res.text();
  const re = /id="(station-[^"]+)"/g;
  let match;
  while ((match = re.exec(html)) !== null) {
    console.log("Found station id:", match[1]);
  }
}
check();
