/** Reads a line from the terminal without echoing it. */
export function askHidden(question: string) {
  const stdin = process.stdin;
  if (!stdin.isTTY) throw new Error("Run this in an interactive terminal.");
  process.stdout.write(question);
  return new Promise<string>((resolve, reject) => {
    let s = "";
    const done = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.off("data", onData);
      process.stdout.write("\n");
    };
    const onData = (chunk: string) => {
      for (const c of chunk) {
        if (c === "\r" || c === "\n") return (done(), resolve(s));
        if (c === "\u0003") return (done(), reject(new Error("Cancelled.")));
        s = c === "\u007f" || c === "\b" ? s.slice(0, -1) : s + c;
      }
    };
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();
    stdin.on("data", onData);
  });
}
