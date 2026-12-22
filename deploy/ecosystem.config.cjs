/* eslint-disable @typescript-eslint/no-require-imports -- PM2 설정은 CommonJS다 */
const path = require("node:path");

module.exports = {
  apps: [{
    name: "ddanjit-arcade",
    cwd: path.resolve(__dirname, ".."),
    script: "node_modules/.bin/next",
    args: "start -H 127.0.0.1",
    interpreter: "node",
    env: {
      NODE_ENV: "production",
      PORT: "3014",
    },
  }],
};
