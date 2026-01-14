import React from "react";
import { getImageUrl } from "../get_image_url";
import { playerIds } from "../Root";

type Props = {
  message: Message;
  disabled: boolean
};

export const nameMap: Record<string, string> = {
    'Just.vicky': 'Vicky',
    'LochNess': 'LochNess',
    'P_3ater': 'Peter',
    'themunck': 'Munck',
    'xkeepxrunningx': 'Avery',
    'miranda': 'Miranda',
    'PaigeSmash': 'Paige',
    'RandomCat': 'Cat',
    'often_nie': 'Nox',
    'Dani - Escape this Podcast': 'Dani',
    'Somedude': 'Alec',
    'CurlyWurly': 'Curly',
    'Jorreston': 'Joseph'
}

const storytellers = [
    'Mousetail',
    'Paige'
];

const spectators = [
    'Nox',
    'Dani',
    'Alec',
    'Curly',
]

export function getPlayerDisplayName(author: DiscordAuthor): string {
  const originalDisplayName = author.global_name || author.username;
  return nameMap[originalDisplayName] ?? originalDisplayName;
}

export function getPlayerAvatarUrl(author: DiscordAuthor): string {
  return getImageUrl(author.avatar
    ? `https://cdn.discordapp.com/avatars/${author.id}/${author.avatar}.png?size=64`
    : "https://cdn.discordapp.com/embed/avatars/0.png");

}

export const MessageComponent: React.FC<Props> = ({ message, disabled }) => {
  const { author, content, timestamp } = message;

  const displayName = getPlayerDisplayName(author);

  const replacedContent = content.replace(
    /<@&?(\d+)>/g,
    (_, number)=>{
        return '@' + (playerIds[number]?getPlayerDisplayName(playerIds[number]): number)
    }
  )

  const avatarUrl = getPlayerAvatarUrl(author);

  const timeString = new Date(
    timestamp.secs_since_epoch * 1000
  ).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div style={{...styles.container,
      opacity: disabled ? '0.5' : 'unset'
    }}>
        { message.showAvatar ?
      <img src={avatarUrl} alt="avatar" style={styles.avatar} />
      : <div>
            <span style={styles.timestampSmall}>{timeString}</span>
        </div>
      }

      <div style={styles.content}>
        {
            message.showAvatar && 
                <div style={styles.header}>
                    <span style={styles.username}>{displayName}</span>
                    {(spectators.indexOf(displayName) >= 0)
                     && <span style={styles.spectatorTag}>Spectator</span>}
                    {(storytellers.indexOf(displayName) >= 0)
                     && <span style={styles.botTag}>Storyteller</span>}
                    <span style={styles.timestamp}>{timeString}</span>
                </div>
        }

        <div style={styles.message}>{replacedContent}</div>
      </div>

      {
        message.attachments.map(i=><img src={
            getImageUrl(i)
        } style={styles.attachment}/>)
      }
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "grid",
    padding: "8px 32px",
    gridTemplateColumns: '122px 1fr',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    fontSize: "30px",
    color: "#dcddde",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: "50%",
    marginRight: 32,
  },
  content: {
    display: "flex",
    flexDirection: "column",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    marginBottom: 4,
  },
  username: {
    fontWeight: 600,
    color: "#ffffff",
  },
  botTag: {
    backgroundColor: "#5865f2",
    color: "#fff",
    fontSize: 20,
    fontWeight: 700,
    padding: "4px 12px",
    borderRadius: 12,
  },
  spectatorTag: {
    backgroundColor: "#f25865",
    color: "#fff",
    fontSize: 20,
    fontWeight: 700,
    padding: "4px 12px",
    borderRadius: 12,
  },
  timestamp: {
    fontSize: 24,
    color: "#a3a6aa",
  },
  timestampSmall: {
    fontSize: 18,
    color: "#a3a6aa",
  },
  message: {
    lineHeight: 1.4,
    whiteSpace: "pre-wrap",
  },
  attachment: {
    gridColumn: '1 / span 2',
    maxWidth: '50%',
    maxHeight: '900px',
    borderRadius: '1rem',
  }
};