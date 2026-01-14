import { encodeHex } from "jsr:@std/encoding/hex";

let saved_scene_data: {
  used: boolean;
  summary: string;
  enabled: boolean;
  number_of_messages: number;
  channel_name: string;
  participants: string[];
  start_time: number;
  message_ranges: {
    first_included_message: number;
    last_included_message: number;
  };
  upto?: number | undefined;
}[] = JSON.parse(await Deno.readTextFile("scenes.json"));

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Method": "*",
};

const startTimeToNumber = (i) => {
  const [minutes, seconds] = i.split(":");
  return +minutes * 60 + seconds;
};

const nameMap: Record<string, string> = {
  "Just.vicky": "Vicky",
  LochNess: "Ness",
  P_3ater: "Peter",
  themunck: "Munck",
  xkeepxrunningx: "Avery",
  miranda: "Miranda",
  PaigeSmash: "Paige",
  RandomCat: "Cat",
  often_nie: "Nox",
  "Dani - Escape this Podcast": "Dani",
  Somedude: "Alec",
  CurlyWurly: "Curly",
  Jorreston: "Joseph",
};

function getAuthorName(author): string {
  let name = author.global_name ?? author.user_name;
  return nameMap[name] ?? name;
}

function getCottageDescription(name: string) {
  let match = name.match(/[a-z]+-cottage-[a-z]+-([a-z]+)/i);

  if (match) {
    return `which is ${match[1]}'s private space to take notes and communicate with the storytellers`;
  }

  if (name == "storyteller-conclave") {
    return "which is where the storytellers discuss things in private";
  }

  if (name == "spectator-chat") {
    return "which is where spectators discuss the state of the game";
  }

  if (name == "town-square") {
    return "where players talk about the game";
  }

  if (name == "general") {
    return "which is where meta discussion about future games and how people are feeling takes place";
  }

  if (name.match(/whisper/)) {
    return "a private channel where two players can communicate. Only a limited number are allowed per day.";
  }

  return "a channel";
}

const glossary = {
  science:
    "science usually refers to executing a player to see if they would die or not, which can give the good team information",

  grandmother:
    "A townsfolk. Learns the role of one good player but dies if the demon kills them",
  sailor:
    "A townsfolk. Has a 50/50 shot of not being able to die, can choose a player each night who could be drunk",
  chaimbermaid: "A townsfolk. Can learn if people wake or not",
  exorcist: "a townsfolk who wants to hide",
  innkeeper: "a townslolk who can protect two players from death",
  gambler:
    "a townfork who can double check a players role but it might kill them",
  gossip:
    "A townsfolk. A gossip can make a public statement during the day and cause death",
  courtier:
    "A townsfolk that benefits from learning which evil characters are in play",
  professor: "A townfolk who can bring someone back to life",
  minstrel: "A townsfolk who can prevent death",
  "tea lady": "A townsfolk who can prevent death",
  pacifict: "A townsfolk who can prevent death",
  fool: "A townslolk who can't die",
  tinker: "An outsider who can die at any time",
  moonchild: "An outsider who can cause a death",
  goon: "An outsider who can turn evil",
  lunatic: "An outsider who thinks they are evil",

  godfather: "An minion who benefits from the death of outsiders",
  "devil's advocate": "An minion who prevents death",
  DA: "Alias for Devil's Advocate, An minion who prevents death",
  Assasin: "An minion who can cause death",
  mastermind:
    "An minion that can give the evil team an extra chance if the demon dies",

  zombul: "A demon who might appear dead",
  pukka: "A demon who can poison a player",
  shabaloth: "A demon who kills two players every night",
  shab: "Short for Shabaloth, A demon who kills two players every night",
  po: "A demon who kills 3 players every other night",
  charge:
    "If a Po chooses not to kill in order to get more kills the night after, this is called a charge.",

  claim:
    "Tell someone what character you are. A hard claim gives a single character while a claim may otherwise include multiple options",
  bluff:
    "Claim a character you are not. Even good characters may bluff. The demon will learn 3 bluffs, characters that are guaranteed not to be in play",
  "double-claim": "Two players claim the same role",

  demon:
    "The demon chooses who to kill at night. Good wins by killing the demon. This script has 4 possible demons: Po, Pukka, Shabaloth, or Zombul",
  minion: "The minions help and support the demon",
  townsfolk:
    "The townsfolk are on the good team and have abilities to help locate the demon",
  outsider:
    "The outsiders are on the good team but have abilities that are harmful to their team",

  clockhand:
    "If the clockhand points at you, it's your turn to vote. Player typically tag the storyteller after they are done voting",
  monk: "An alias for munck",
  "fang-very": "an alias for avery",
  sleep: "purposefully choose not to execute anyone",
};

const createTranscript = (
  messages: any[],
  playerIds: Record<string, any>,
): string => {
  return messages
    .map(
      (i: {
        author: {
          global_name: string | undefined;
          user_name: string;
        };
        content: string;
      }) =>
        `${getAuthorName(i.author)}: ${i.content
          .replace(/<@&?(\d+)>/g, (_, number) => {
            return (
              "@" +
              (playerIds[number]
                ? getAuthorName(playerIds[number])
                : "undefined")
            );
          })
          .replace(/\n/g, "\n" + getAuthorName(i.author) + ": ")}`,
    )
    .join("\n");
};

Deno.serve(async (req) => {
  const url = new URL(req.url);

  if (req.method === "POST" && url.pathname === "/post_summary") {
    const {
      conversation: body,
      startTime,
      playerIds,
    } = JSON.parse(await req.text());

    const messagesSlice = body.messages.slice(body.startIndex);

    const encoded_name = encodeHex(
      await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(
          JSON.stringify({
            slice: messagesSlice,
          }),
        ),
      ),
    );
    if (!saved_scene_data[encoded_name]) {
      const transcript: string = createTranscript(messagesSlice, playerIds);

      const context =
        body.startIndex > 0
          ? createTranscript(
              body.messages.slice(body.startIndex - 5, body.startIndex),
              playerIds,
            )
          : "";

      let glossaryText = "";

      let transcriptLower = transcript.toLocaleLowerCase();
      Object.entries(glossary).forEach(([key, value]) => {
        if (
          transcriptLower.indexOf(key) >= 0 ||
          glossaryText.indexOf(key) >= 0
        ) {
          glossaryText += `${key}: ${value}\n`;
        }
      });

      const prompt =
        `Lochness (shortened to Ness), Gijs, Joseph, Quin, Cat, Munck (Also known as Monk), Pete, and Vicky, Avery, Tiffany, Miranda, and Lea are playing the social Deduction game Blood on the Clocktower.
            In this game,there is a good team consisting of townsfolk and outsiders; and an evil team consisting of a demon and several minions.
            A transcript of a fragment of a conversation is given below after "START OF TRANSCRIPT". Please provide a short, 1 sentence, summary of the transcript.
            Do not make anything up, if the transcript is empty or you don't understand it, say so. This was posted in a channel "${body.name}",  ${getCottageDescription(body.name)}.
            Output only the summary. Do not explain the game itself, as I will ask for more summaries of many
            conversations inside the game.
            Paige and Mousetail are storytellers, not players. Any other mentioned names are spectators.${glossaryText ? "\n\nGLOSSARY\n" + glossaryText : ""}
            ${context ? "\nCONTEXT (last 5 messages in the channel, ignore)\n" + context + "\n" : ""}
            START OF TRANSCRIPT
                ${transcript}`
          .split("\n")
          .map((i) => i.trimStart())
          .join("\n");

      console.log("About to summarize", prompt);

      const summaryResponse = await fetch(
        "http://localhost:11434/api/generate",
        {
          method: "POST",
          body: JSON.stringify({
            model: "gemma3",
            prompt: prompt,
            stream: false,
          }),
        },
      );
      const summary = (await summaryResponse.json())["response"].trim();

      saved_scene_data[encoded_name] = {
        summary: summary,
        enabled: true,
        used: false,
        number_of_messages: body.messages.length,
        channel_name: body.name,
        start_time: startTime,
        message_ranges: {
          first_included_message: body.startIndex,
          last_included_message: body.startIndex + messagesSlice.length,
        },
        participants: [
          ...new Set<string>(
            messagesSlice.map(
              (i: { author: {} }) => "" + getAuthorName(i.author),
            ),
          ),
        ],
      };

      await Deno.writeTextFile(
        "scenes.json",
        JSON.stringify(
          Object.fromEntries(
            Object.entries(saved_scene_data).sort(
              (a, b) =>
                startTimeToNumber(a[1].start_time) -
                startTimeToNumber(b[1].start_time),
            ),
          ),
          undefined,
          4,
        ),
      );
    }

    saved_scene_data[encoded_name].used = true;
    saved_scene_data[encoded_name].number_of_messages = messagesSlice.length;
    saved_scene_data[encoded_name].channel_name = body.name;
    saved_scene_data[encoded_name].start_time = startTime;
    saved_scene_data[encoded_name].message_ranges ??= {
      first_included_message: body.startIndex,
      last_included_message: body.startIndex + messagesSlice.length,
    };
    saved_scene_data[encoded_name].participants = [
      ...new Set(
        messagesSlice.map((i: { author: {} }) => "" + getAuthorName(i.author)),
      ),
    ] as string[];
    return new Response(JSON.stringify(saved_scene_data[encoded_name]), {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        ...headers,
      },
    });
  }

  if (req.method === "GET" && url.pathname == "/initialize") {
    console.log("Starting initialize");
    saved_scene_data = JSON.parse(await Deno.readTextFile("scenes.json"));

    for (const [key, value] of Object.entries(saved_scene_data)) {
      value.used = false;
    }

    return new Response("ok", {
      status: 200,
      headers: headers,
    });
  }

  if (req.method === "GET" && url.pathname === "/finalize") {
    console.log("Starting finalize");
    await Deno.writeTextFile(
      "scenes.json",
      JSON.stringify(
        Object.fromEntries(
          Object.entries(saved_scene_data).sort(
            (a, b) => a[1].start_time - b[1].start_time,
          ),
        ),
        undefined,
        4,
      ),
    );

    console.log("Preparing response");

    return new Response("ok", {
      status: 200,
      headers: headers,
    });
  }

  return new Response("Not Found" + url.pathname, {
    status: 404,
    headers: headers,
  });
});
