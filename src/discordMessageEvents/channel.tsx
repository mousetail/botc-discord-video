import React from "react";
import { MessageComponent } from "./message";
import { staticFile } from "remotion";

export const ChannelComponent: React.FC<{
    channel: Channel,
    messages: Message[]
}> = ({channel, messages}) => {

    return <div style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: channel.backgroundImage ? `linear-gradient(
          rgba(0, 0, 0, 0.7), 
          rgba(0, 0, 0, 0.7)
        ), no-repeat top right url(${staticFile(channel.backgroundImage)}),
        black` : "#36393f",
      }}>
        <div style={{
          color: 'white',
          fontSize: 48,
          fontFamily: 'sans-serif',
          background: "#26292f",
          padding: '0.75rem 2rem',
        }}>
          # { channel.name }
        </div>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'end',
          height: 'calc(100% - 2rem)',
          overflow: 'hidden'
        }}>
          {
            channel.messages.map((i: number, index: number)=>(<><MessageComponent
              message={messages[i]}
              key={messages[i].message_id}
              disabled={index < channel.startIndex}
            />
            { index}
            </>))
          }</div>
      </div>
}