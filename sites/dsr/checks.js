// What tools/scene-rules.js has to know about the bosses. The eyes in P4 and the
// two dragons in P6 stay where they are and hit from any distance or from afar.
// Nidhogg and the Dragon-king never leave the middle, in every recording.
const notWalking=[4,6],turningOnly=[3,7]
const autoReach=(p,foe)=>p===4?Infinity:p===6?dragonReach:foe.r+3.6
