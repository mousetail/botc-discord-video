

type TimeStamp = {
    secs_since_epoch: number,
    nanos_since_epoch: number
}
  
type Message = {
    content: string,
    author: DiscordAuthor,
    message_id: string,
    timestamp: TimeStamp,
    attachments: string[],
    showAvatar: boolean
}  

type DiscordAuthor = {
    id: string;
    username: string;
    global_name: string | null;
    avatar: string | null;
    bot: boolean;
};

type Channel = {
    name: string,
    messages: number[],
    type: 'channel' | 'thread' | 'voting',
    backgroundImage: string | undefined,
    startIndex: number,
    votes?: Votes | undefined
}

type PlayerName = 'Vicky' | 'Avery' | 'Tiffany' | 'Miranda' | 'Lea' | 'LochNess' | 'Gijs' | 'Joseph' | 'Quin' | 'Cat' | 'Munck' | 'Peter';

type Votes = {
    nominator: PlayerName,
    nominee: PlayerName,
    vote_start: number,
    votes: Record<PlayerName, boolean>,
    absolute_start_time: number,
    accusation: string,
    defense: string
}