import { spawn } from "node:child_process"
import { once } from "node:events"
import { text } from "node:stream/consumers"
import { Plugin } from "@opencode/plugin"

export default Plugin.define({
  id: "run-slop",
  async setup(ctx) {
    await ctx.tool.transform((editor) => {
      editor.add({
        name: "run_slop",
        description: "Run a SlopLang file with Sloperator and return stdout, stderr, and exitCode as JSON.",
        input: {
          type: "object",
          properties: {
            path: { type: "string", minLength: 1, description: "Absolute or project-relative file path" },
          },
          required: ["path"],
          additionalProperties: false,
        },
        options: { codemode: false },
        async execute(input) {
          const { path } = input as { path: string }
          const child = spawn("uv", ["run", "--no-active", "sloperator.py", path], {
            cwd: ctx.location.project.directory,
            stdio: ["ignore", "pipe", "pipe"],
          })
          const [stdout, stderr, [exitCode]] = await Promise.all([
            text(child.stdout),
            text(child.stderr),
            once(child, "close"),
          ])
          return { content: JSON.stringify({ stdout, stderr, exitCode }) }
        },
      })
    })
  },
})
