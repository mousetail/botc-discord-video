import { exists } from "jsr:@std/fs/exists";
import { encodeHex } from "jsr:@std/encoding/hex";

if (Deno.args[0] == "--help") {
    console.log(`
Options:
  --help Display this help text
  --fetch Fetch the new data from the server

Pre-processes discord logs by downloading all static files.
    `)
    Deno.exit(1);
}

if (Deno.args[0] == "--fetch") {
    const command = new Deno.Command("scp", {
        args: [
            "ubuntu@mousetail.nl:/app/botc-voting-bot/message_log.jsonl",
            "public/message_log.jsonl"
        ]
    });

    const {code, stdout, stderr} = await command.output();
    console.log(new TextDecoder().decode(stdout));
    console.error(new TextDecoder().decode(stderr));
}

async function saveUrl(name) {
    const extension = name.split('.').reduce((_,b)=>b).split('?')[0];
    const encoded_name = encodeHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(name)));

    const fullPath = `public/hashed_files/${encoded_name}.${extension}`;
    console.log(name, fullPath);

    if (await exists(fullPath)) {
        console.log("Skipping path because it exists");
        return;
    }

    const response = await fetch(name);
    const text = new Uint8Array(await response.arrayBuffer());

    await Deno.writeFile(fullPath, text)
}

const text = (await Deno.readTextFile('public/message_log.jsonl')).trimEnd().split('\n').map(
    i=>JSON.parse(i)
);
for (let [message_type, timestamp, ...message_data] of text) {
    if (message_type === "new_message") {
      const [message_id, content, author, channel_id, thread_id, attachments] = message_data;
      for (let attachment of attachments ?? []) {
        await saveUrl(attachment);
      }

      const avatarUrl = author.avatar
      ? `https://cdn.discordapp.com/avatars/${author.id}/${author.avatar}.png?size=64`
      : "https://cdn.discordapp.com/embed/avatars/0.png";

      await saveUrl(avatarUrl);
    }
}


