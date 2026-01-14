
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MessageComponent } from "./message";
import { ChannelComponent } from "./channel";
import { VotingComponent } from "./voting";
import { useMemo } from "react";
import { playerIds } from "../Root";

export const DiscordMessageEvents: React.FC<{conversations: Channel[],
  messages: Message[]
}> = ({conversations, messages}) => {
  

    const frame = useCurrentFrame();
    const { width, height, fps, durationInFrames } = useVideoConfig();

    const room = conversations[Math.floor(frame/30)]

    return <AbsoluteFill style={{
      
    }}>
      {
        room.type === 'voting' ?
        <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", height: `${height}px`,
          gridAutoRows: `${height}px`
        }}>
          <VotingComponent votes={room.votes} second={Math.floor(frame/30)}/>
          <ChannelComponent channel={room} messages={messages}/>
        </div>
        :
      <ChannelComponent channel={room} messages={messages}/>
      }
    </AbsoluteFill>
}