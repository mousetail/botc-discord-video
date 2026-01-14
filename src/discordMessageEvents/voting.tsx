import { useMemo } from "react"
import { getPlayerAvatarUrl, getPlayerDisplayName } from "./message"
import { playerIds } from "../Root"
import { staticFile } from "remotion"

const playerOrder: PlayerName[] = [
    "LochNess",
    "Gijs",
    "Joseph",
    "Quin",
    "Cat",
    "Munck",
    "Peter",
    "Vicky",
    "Avery",
    "Tiffany",
    "Miranda",
    "Lea"
]

export const VotingComponent: React.FC<{votes: Votes
    second: number
}> = ({votes, second}) => {
    const playerNamesToAvatarMap = useMemo<Record<string, DiscordAuthor>>(
        ()=>{
          return Object.fromEntries(Object.entries(playerIds).map(
            ([id, entity])=>[
                getPlayerDisplayName(entity), entity
            ]
          ))
        },
        []
    )

    const frame = second - votes.absolute_start_time - votes.vote_start;

    if (frame < 0) {
        return <div style={{
            fontSize: "4rem",
            backgroundColor: "#001200",
            color: "white",
            fontFamily: "sans-serif",
            textAlign: "center",
            padding: "4rem"
        }}>
            Nominations Are Open
        </div>
    }

    const calculateDialAngle = () => {
        let angle = (frame - 4) / 12 * Math.PI * 2  + 1;
        return angle;
    }

    return <div style={{
        fontSize: "4rem",
        backgroundColor: "#001200",
        color: "white",
        fontFamily: "sans-serif",
        textAlign: "center",
        padding: "4rem"
    }}>
        <div style={{display: 'flex', gap: '1rem', justifyContent: 'space-around', alignItems: 'center'}}>
            <img src={
                getPlayerAvatarUrl(playerNamesToAvatarMap[votes.nominator])
            } style={avatarStyle}/>
            {votes.nominator}
            <div style={{color: '#bbb', margin: '1rem', fontSize: '2rem'}}>
                nominates
            </div>
            <img src={
                getPlayerAvatarUrl(playerNamesToAvatarMap[votes.nominee])
            } style={avatarStyle}/>
            {votes.nominee}
        </div>
        {
            frame > 1 && <>
            <div style={{fontSize: '3rem', marginTop: '2rem'}}>Accusation</div>
            <div style={{fontSize: '2rem'}}>
                {votes.accusation}
            </div>
            </>
        }
        {
            frame > 2 && <>
                <div style={{fontSize: '3rem', marginTop: '2rem'}}>
                    Defense
                </div>

                <div style={{fontSize: '2rem'}}>
                    {votes.defense}
                </div>
            </>
        }
        {
            frame > 3 && <div style={{
                position: 'relative',
                width: '100%',
                height: '50%'
            }}>
                {
                    playerOrder.map(
                        (playerName, index)=>{
                            return <div key={playerName}
                                style={{
                                    position: 'absolute',
                                    top: `calc(50% + ${Math.sin(index / 12 * Math.PI * 2 + 1) * 225}px)`,
                                    left: `calc(50% + ${Math.cos(index / 12 * Math.PI * 2 + 1) * 350 - 100}px)`,
                                    width: '300px',
                                    textAlign: 'left'
                                }}
                            >
                                <img
                                    src={getPlayerAvatarUrl(playerNamesToAvatarMap[playerName])}
                                    style={avatarStyle}
                                />

                                <span style={{fontSize: '2rem'}}>
                                    { playerName }
                                </span>
                            </div>
                        }
                    )
                }

                <div style={{
                    position: 'absolute',
                    left: '50%',
                    top: '59%',
                    width: '0',
                    height: '0',
                    transform: `rotate(
                        ${calculateDialAngle()}rad
                    ) scale(0.4)`
                }}>
                    <img src={staticFile("/big-hand.png")}
                        style={{
                            marginLeft: '-190px',
                            marginTop: '-71px',
                        }}
                    />
                </div>
            </div>
        }
    </div>
}

const avatarStyle: React.CSSProperties = {
    width: '4rem',
    height: '4rem',
    marginRight: '1rem',
    borderRadius: '2rem',
    verticalAlign: 'middle'
}