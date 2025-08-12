const fs = require("fs").promises;
const path = require("path");

function makeStore(filename, initial = []) {
  const filePath = path.join(__dirname, "..", "data", filename);

  async function read() {
    try {
      const buf = await fs.readFile(filePath, "utf8");
      return JSON.parse(buf);
    } catch (e) {
      if (e.code === "ENOENT") {
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, JSON.stringify(initial, null, 2));
        return [...initial];
      }
      throw e;
    }
  }

  async function write(data) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  }

  return { read, write, filePath };
}

module.exports = { makeStore };
