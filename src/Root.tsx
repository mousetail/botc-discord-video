import { Composition, staticFile } from "remotion";
import { HelloWorld, myCompSchema } from "./HelloWorld";
import { Logo, myCompSchema2 } from "./HelloWorld/Logo";
import { DiscordMessageEvents } from "./discordMessageEvents/discordMessageEvents";

const channelNames: Record<string, string> = {
  '1451347936356335758': 'ganymede-cottage-one-lochness',
  '1451347984099971304': 'titan-cottage-two-gijs',
  '1451348030459482144': 'callisto-cottage-three-joseph',
  '1451348077620494428': 'io-cottage-four-quin',
  '1451348108758880318': 'luna-cottage-five-cat',
  '1451348143865336001': 'europa-cottage-six-monk',
  '1451348183061102826': 'rhea-cottage-seven-pete',
  '1451348237616414867': 'iapetus-cottage-eight-vicky',
  '1451348271745335421': 'charon-cottage-nine-avery',
  '1451348318641979583': 'dione-cottage-ten-tiffany',
  '1451348360110936164': 'phobos-cottage-eleven-miranda',
  '1457142896854565159': 'triton-cottage-twelve-lea',

  '1407938048141951026': 'spectator-chat',
  '1457139261676720200': 'town-square',
  '1408891772800864418': 'whisper-tracking',
  '1407922457746341910': 'general',
  '1407934561127760002': 'storyteller-conclave',
  '1457297606391631954': 'conditionals-queue',
  '1408197934289260686': 'rules-clarification',

  '1457169112978555095': 'day-1-peter-monk',
  '1457170170375311401': 'day-1-ness-cat',
  '1457173020266201264': 'day-1-ness-vicky',
  '1457173305193795715': 'day-1-joseph-monk',
  '1457175126213918841': 'day-1-peter-cat',
  '1457178229705277562': 'day-1-monk-lea',
  '1457187264831684779': 'day-1-avery-lea',
  '1457354138043027620': 'day-1-gijs-peter',
  '1457354211368112231': 'day-1-quin-cat',
  '1457357723380355274': 'day-1-vicky-tiffany',
  '1457365399531425825': 'day-1-quin-miranda',
  '1457350466324140166': 'day-1-gijs-cat',

  '1457205339819610366': 'neighbour-chat-lea-miranda',
  '1457353887634821344': 'neighbour-chat-cat-munck',
}

const channelBackgroundImages: Record<string, string> = {
  '1451347936356335758': '/moons/ganymede.png',
  '1451347984099971304': '/moons/titan.png',
  '1451348030459482144': '/moons/callisto.png',
  '1451348077620494428': '/moons/io.png',
  '1451348108758880318': '/moons/luna.png',
  '1451348143865336001': '/moons/europa.png',
  '1451348183061102826': '/moons/rhea.png',
  '1451348237616414867': '/moons/iapetus.png',
  '1451348271745335421': '/moons/charon.png',
  '1451348318641979583': '/moons/dione.png',
  '1451348360110936164': '/moons/phobos.png',
  '1457142896854565159': '/moons/triton.png',
}

export const playerIds: Record<string, DiscordAuthor> = {
  '1407926973233234000': {
    username: 'Storyteller',
    global_name: 'Storyteller',
    id: '1407926973233234000',
    bot: true,
    avatar: '1407926973233234000'
  },
  '1407927016497352735': {
    username: 'Spectator',
    global_name: 'Spectator',
    id: '1407927016497352735',
    bot: true,
    avatar: '1407927016497352735'
  }
}


let message_index=1;
function createInitialMessage(text: string, channel_id: string, icon: string | undefined): any[] {
  return ["new_message", {"secs_since_epoch":1767483102,"nanos_since_epoch":852748598},`1457154488577${163438-message_index++}`,text,{"id":"341007047594082305","username":"paigesmash","global_name":"PaigeSmash","avatar":"b9ab5c8e378036bd662aceaeace6be87","bot":false,"system":false,"mfa_enabled":false,"banner":null,"accent_color":null,"locale":null,"verified":null,"email":null,"flags":0,"premium_type":0,"public_flags":0,"member":null},channel_id,null,icon ? [icon]: []]
}

function shouldStartNewConverstaion(previousConversation: Channel,
  newTimestamp: TimeStamp,
  messages: Message[]
): boolean {
  let lastMessage: Message = messages[previousConversation.messages[previousConversation.messages.length - 1]];

  if (previousConversation.messages.length == 1) {
    return false
  }

  let maxTimeInHours = 
                       previousConversation.messages.length > 50 ? 0.5 :
                       previousConversation.messages.length > 10 ? 1 :
                       previousConversation.messages.length > 1 ? 2 : 3;

  return lastMessage?.timestamp.secs_since_epoch <
    newTimestamp.secs_since_epoch - 60 * 60 * maxTimeInHours;
}

async function eventsToMessageList(events: any[][]): Promise<{
  conversations: Channel[], messages: Message[]}> {
  const out: Channel[] = [];
  const conversations: Channel[] = [];
  const latestConversationInRoom = new Map<string, number>();
  const rooms = new Map<string, Message[]>();
  const messages: Message[] = [];

  await fetch('http://localhost:8000/initialize', {
    method: 'GET'
  });

  events.unshift(
    createInitialMessage("You are the Tinker", "1451347936356335758", "role_icons/Icon_tinker.png"),

    createInitialMessage("You are the Po", "1451348030459482144", "role_icons/Icon_po.png"),
    createInitialMessage("Your minions are Lea & Munck", "1451348030459482144", undefined),
    createInitialMessage("Bluffs are Courtier, Chambermaid, and Gambler", "1451348030459482144", undefined),

    createInitialMessage("You are the Innkeeper", "1451348077620494428", "role_icons/Icon_innkeeper.png"),
    createInitialMessage("You are the Gossip", "1451348108758880318", "role_icons/Icon_gossip.png"),

    createInitialMessage("You are the Mastermind", "1451348143865336001", "role_icons/Icon_mastermind.png"),
    createInitialMessage("Your demon is Joseph", "1451348143865336001", undefined),
    createInitialMessage("Your fellow minion is Lea", "1451348143865336001", undefined),

    createInitialMessage("You are the Sailor", "1451348183061102826", "role_icons/Icon_sailor.png"),

    createInitialMessage("You are the grandmother", "1451348237616414867", "role_icons/Icon_grandmother.png"),
    createInitialMessage("Your learn that Ness is your grandchild and the Tinker", "1451348237616414867", undefined),

    createInitialMessage("You are the Fool", "1451348271745335421", "role_icons/Icon_fool.png"),
    createInitialMessage("You are the professor", "1451348318641979583", "role_icons/Icon_professor.png"),
    createInitialMessage("You are the goon", "1451348360110936164", "role_icons/Icon_goon.png"),

    createInitialMessage("You are the Assasin!", "1457142896854565159", "role_icons/Icon_assassin.png"),
    createInitialMessage("Your demon is Joseph", "1457142896854565159", undefined),
    createInitialMessage("Your fellow minion is Munck", "1457142896854565159", undefined),

    createInitialMessage("You are the Minstrel", "1451347984099971304", "role_icons/Icon_minstrel.png"),
  )

  for (let [event_type, timestamp, ...message_data] of events) {
    if (event_type == "new_message") {
      const [message_id, content, author, channel_id, thread_id, attachments]= message_data as [string, string, DiscordAuthor, string, string, string[]];

      if (!content && !attachments) {
        continue;
      }

      if (content.match(/^(End |Start )?Whisper.*(\d+\/\d+)/i) !== null) {
        continue;
      }

      if (content.match(/wanna chat|down for a chat|open for chat/i) !== null) {
        continue;
      }

      if (content === "<@&1407926973233234000> <@&1407927016497352735>") {
        continue;
      }

      if (!rooms.has(channel_id)) {
        rooms.set(channel_id, [])
      }

      let room = rooms.get(channel_id)!;

      playerIds[author.id] = author;

      let conversationsIndex = latestConversationInRoom.get(channel_id);
      if (conversationsIndex === undefined || shouldStartNewConverstaion(conversations[conversationsIndex], timestamp, messages)
      ) {
        conversations.push({
          messages: conversationsIndex ? [...conversations[conversationsIndex].messages] : [],
          name: channelNames[channel_id] ?? channel_id,
          backgroundImage: channelBackgroundImages[channel_id],
          type: 'channel',
          startIndex: conversationsIndex ? conversations[conversationsIndex].messages.length : 0
        });
        conversationsIndex = conversations.length - 1;
        latestConversationInRoom.set(channel_id, conversationsIndex);
      }

      messages.push(
        {
          content,
          author,
          message_id,
          timestamp,
          attachments: attachments ?? [],
          showAvatar: room.length == 0 || room[room.length - 1].author.id != author.id
        }
      )
      conversations[conversationsIndex].messages.push(
        messages.length - 1
      );
    }

    // ["thread_create",{"secs_since_epoch":1767580995,"nanos_since_epoch":615764413},"1457565015979851827","Whisper day 1 Quin/Lochness",{"archived":false,"auto_archive_duration":4320,"archive_timestamp":"2026-01-05T02:43:00.058Z","locked":false,"create_timestamp":"2026-01-05T02:43:00.058Z","invitable":true}]
    if (event_type == "thread_create" && message_data.length == 3) {
      const [thread_id, thread_name, thread_meta] = message_data;
      channelNames[thread_id] = thread_name;
    }
  }

  conversations.sort(
    (a,b)=>a.messages[a.messages.length-1]-b.messages[b.messages.length-1]
  );

  for (const conversation of conversations) {
    const response = await fetch('http://localhost:8000/post_summary', {
      method: 'POST',
      body: JSON.stringify({
        conversation: {
          ...conversation,
          messages: conversation.messages.map(i=>messages[i])
        },
        startTime: `${Math.floor(out.length / 60)}`.padStart(2,'0')+':'+`${out.length % 60}`.padStart(2,'0'),
        playerIds
      })
    });
    const data = await response.json();

    if (data.enabled) {
      let startIndex: number = data.message_ranges.first_included_message;
      let end_index = data.message_ranges.last_included_message + 1;
      let lag_time = data.votes ?
        Math.max(1, Object.entries(data.votes.votes).length +  data.votes.vote_start + 1 -
        (end_index - startIndex)): 1;

      const votes: Votes = {
        ...data.votes,
        absolute_start_time: out.length
      };

      for (let i=startIndex+1; i<end_index + 1; i++) {
        out.push({
          ...conversation,
          startIndex: startIndex,
          type: data.type ?? "channel",
          messages: conversation.messages.slice(0,i),
          votes
        })
      }

      for (let i=0; i<lag_time; i++) {
        out.push({
          ...conversation,
          type: data.type ?? "channel",
          startIndex: startIndex,
          messages: conversation.messages.slice(0, end_index),
          votes
        })
      }
    }
  }

  await fetch('http://localhost:8000/finalize', {
    method: 'GET'
  });

  return {
    conversations: out,
    messages: messages
  };
}

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DiscordBOtcEvents"
        component={DiscordMessageEvents}
        fps={30}
        width={1920}
        height={1080}
        durationInFrames={900}
        defaultProps={{messages: [], conversations: []}}
        calculateMetadata={async ({props})=>{
          const response = await fetch(staticFile('/message_log.jsonl'));
          const data = await eventsToMessageList((await response.text()).trimEnd().split('\n').map(
            i=>{
              return JSON.parse(i)
            }
          ));

          return {
              props: {
              ...props,
              conversations: data.conversations,
              messages: data.messages
            },
            durationInFrames: data.conversations.length * 30
          }
        }}  
      />

      {/* Mount any React component to make it show up in the sidebar and work on it individually! */}

      <Composition
        // You can take the "id" to render a video:
        // npx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        schema={myCompSchema}
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
          logoColor1: "#91EAE4",
          logoColor2: "#86A8E7",
        }}
      />
      <Composition
        id="OnlyLogo"
        component={Logo}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        schema={myCompSchema2}
        defaultProps={{
          logoColor1: "#91dAE2" as const,
          logoColor2: "#86A8E7" as const,
        }}
      />
    </>
  );
};
