// Every spoken line in the game. Pak Darno remembers what the player has already done, so
// his answers change as the night goes on; Rara narrates what she finds. A line is a speaker
// plus text; the world picks which line a hotspot gives from the flags, never at random.

/** Rara, the player character, talking to herself or to the player. */
export const RARA = 'Rara';
/** Pak Darno, the satay vendor, the only person still awake in the lane. */
export const DARNO = 'Pak Darno';

/**
 * What Pak Darno says when talked to. He remembers: before the key is found he points at the
 * mat; after the chest is open he worries about the ticket; after the lantern is lit he
 * celebrates. The first talk also records the first clue.
 */
export function darnoLine(flags) {
  if (flags.lanternLit) {
    return {
      speaker: DARNO,
      text: 'Look at her glow! The festival is saved, child — and you did it before midnight. I owe you the best satay in Yogyakarta.',
    };
  }
  if (flags.chestOpen) {
    return {
      speaker: DARNO,
      text: 'A torn ticket? Hmm. The ticket man at the gate tears one for every lantern that leaves the market. Someone carried ours out in a basket.',
    };
  }
  if (flags.keyFound && flags.jarFound) {
    return {
      speaker: DARNO,
      text: 'Key and fireflies — good. The chest under the great lantern holds her. Open it, and give her back her light.',
    };
  }
  if (flags.keyFound) {
    return {
      speaker: DARNO,
      text: 'You found the key! Now the fireflies — old Mbok keeps a jar of them on the toy stall. Their light is the only one the lantern trusts.',
    };
  }
  if (flags.jarFound) {
    return {
      speaker: DARNO,
      text: 'Fireflies already! Quick hands. The chest key is under the woven mat by the lantern stall — I hid it there this morning, before the thief came.',
    };
  }
  return {
    speaker: DARNO,
    text: 'Child, the Lentera Agung is gone dark! Someone took her light an hour ago. The chest key is under the woven mat — and Mbok\'s firefly jar sits on the toy stall.',
  };
}

/** What Rara says when she lifts the mat, before and after the key is taken. */
export function matLine(flags) {
  if (flags.keyFound) {
    return { speaker: RARA, text: 'Just dust and one lost peanut under the mat now. The key is safe in my pocket.' };
  }
  return { speaker: RARA, text: 'There — a brass key, warm from the day. Darno hid it well.' };
}

/** What Rara says about the firefly jar, before and after she takes it. */
export function jarLine(flags) {
  if (flags.jarFound) {
    return { speaker: RARA, text: 'The jar is empty now — its fireflies are already doing their work.' };
  }
  return { speaker: RARA, text: 'A jar of fireflies, blinking like tiny lamps. Mbok leaves it here for children who are afraid of the dark.' };
}

/** What the sleeping cat says, in its own way. Petting it is the game's one useless joy. */
export function catLine(firstPet) {
  if (!firstPet) {
    return { speaker: RARA, text: 'Kucing purrs louder. Some mysteries solve themselves by waiting.' };
  }
  return { speaker: RARA, text: 'Kucing the cat sleeps on the warm wood, dreaming of fish. I pet her once, gently.' };
}

/** What the chest says back: locked, unlocked with the key, or already open. */
export function chestLine(flags, usedKey) {
  if (flags.chestOpen) {
    return { speaker: RARA, text: 'The chest stands open. Inside: the Lentera Agung, dark as a closed eye, and a torn festival ticket.' };
  }
  if (usedKey) {
    return { speaker: RARA, text: 'The brass key turns! Inside the chest: the Lentera Agung — and a torn ticket, half a footprint in paper.' };
  }
  return { speaker: RARA, text: 'Locked. A brass padlock, old as the market itself. Darno must know where the key is.' };
}

/** Rara trying an inventory item on a hotspot where it does not belong. */
export function wrongUseLine(itemName, hotspotShort) {
  return {
    speaker: RARA,
    text: `The ${itemName} does not belong on the ${hotspotShort}. I should think, not fumble.`,
  };
}

/** The line that plays when the lantern is lit and the game is won. */
export function lanternLitLine() {
  return {
    speaker: RARA,
    text: 'The fireflies rise — and the Lentera Agung wakes! Gold spills over the whole lane. The festival is saved!',
  };
}

/** The hint the game shows when the player clicks a hotspot with nothing selected. */
export function hintFor(hotspotId) {
  switch (hotspotId) {
    case 'darno': return 'Ask Darno what happened.';
    case 'mat': return 'Something glints under the mat.';
    case 'chest': return 'The chest is locked tight.';
    case 'jar': return 'The fireflies glow softly.';
    case 'cat': return 'The cat sleeps on.';
    default: return '';
  }
}
