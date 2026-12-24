/** A local stand-in for OpenRouter, the Claude Messages API and Resend's email API. It never leaves this machine. */
import http from "node:http";

let last = null;
let lastEmail = null;

http
  .createServer(async (req, res) => {
    if (req.url === "/health") return res.end("ok");
    if (req.url === "/last") return res.end(JSON.stringify(last));
    let raw = "";
    for await (const chunk of req) raw += chunk;
    if (req.url === "/last-email") return res.end(JSON.stringify(lastEmail));
    if (req.url === "/emails") {
      lastEmail = { authorization: req.headers.authorization, ...JSON.parse(raw) };
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ id: "email_1" }));
    }
    last = JSON.parse(raw);
    const question = last.messages.at(-1).content;

    if (question.includes("[provider down]")) {
      res.writeHead(401, { "content-type": "application/json" });
      return res.end(JSON.stringify({ type: "error", error: { type: "authentication_error", message: "secret-detail" } }));
    }

    res.writeHead(200, { "content-type": "text/event-stream" });
    if (req.url === "/chat/completions") {
      const chunk = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`);
      res.write(": OPENROUTER PROCESSING\n\n");
      for (const content of ["Live ", "answer."]) chunk({ choices: [{ delta: { content }, finish_reason: null }] });
      if (question.includes("[cut off]")) return setTimeout(() => res.destroy(), 200);
      if (question.includes("[late error]")) chunk({ error: { code: 502, message: "secret-detail" }, choices: [{ delta: {}, finish_reason: "error" }] });
      else chunk({ choices: [{ delta: {}, finish_reason: question.includes("[refuse]") ? "content_filter" : "stop" }] });
      return res.end("data: [DONE]\n\n");
    }
    const send = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
    send("message_start", {
      message: { id: "msg_1", type: "message", role: "assistant", model: last.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } },
    });
    send("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
    for (const text of ["Live ", "answer."]) send("content_block_delta", { index: 0, delta: { type: "text_delta", text } });
    if (question.includes("[cut off]")) return setTimeout(() => res.destroy(), 200);
    send("content_block_stop", { index: 0 });
    const stop_reason = question.includes("[refuse]") ? "refusal" : "end_turn";
    send("message_delta", { delta: { stop_reason, stop_sequence: null }, usage: { output_tokens: 2 } });
    send("message_stop", {});
    res.end();
  })
  .listen(3199, "127.0.0.1");
