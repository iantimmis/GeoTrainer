import type { Place } from '../../game/types'

/** A sea creature, and the Wikipedia article whose lead photo shows it. */
export interface Creature extends Place {
  article: string
}

const c = (name: string, article: string, aliases?: string[]): Creature => ({
  id: name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, ''),
  name,
  article,
  aliases,
})

/** Reef fish, sharks and rays, invertebrates and sea mammals a young sticker collector is likely to meet. */
export const creatures: Creature[] = [
  // Reef fish
  c('Clownfish', 'Ocellaris_clownfish', ['Clown fish', 'Anemonefish', 'Nemo']),
  c('Blue tang', 'Paracanthurus', ['Regal tang', 'Dory', 'Palette surgeonfish']),
  c('Yellow tang', 'Yellow_tang'),
  c('Moorish idol', 'Moorish_idol'),
  c('Lionfish', 'Pterois', ['Lion fish']),
  c('Pufferfish', 'Guineafowl_puffer', ['Puffer fish', 'Puffer', 'Blowfish']),
  c('Porcupinefish', 'Diodontidae', ['Porcupine fish']),
  c('Emperor angelfish', 'Emperor_angelfish'),
  c('Butterflyfish', 'Copperband_butterflyfish', ['Butterfly fish']),
  c('Parrotfish', 'Parrotfish', ['Parrot fish']),
  c('Picasso triggerfish', 'Lagoon_triggerfish', ['Triggerfish', 'Humuhumunukunukuapuaa']),
  c('Yellow boxfish', 'Yellow_boxfish', ['Boxfish']),
  c('Clown triggerfish', 'Clown_triggerfish'),
  c('Royal gramma', 'Royal_gramma'),
  c('Seahorse', 'Seahorse', ['Sea horse']),
  c('Leafy seadragon', 'Leafy_seadragon', ['Sea dragon', 'Seadragon']),
  c('Moray eel', 'Moray_eel', ['Moray']),
  c('Garden eel', 'Garden_eel'),
  c('Grouper', 'Grouper'),
  c('Barracuda', 'Barracuda'),
  c('Frogfish', 'Frogfish'),
  c('Stonefish', 'Synanceia_verrucosa'),
  // Open ocean and deep sea fish
  c('Tuna', 'Tuna'),
  c('Swordfish', 'Swordfish'),
  c('Sailfish', 'Sailfish'),
  c('Flying fish', 'Flying_fish', ['Flyingfish']),
  c('Ocean sunfish', 'Ocean_sunfish', ['Sunfish', 'Mola', 'Mola mola']),
  c('Anglerfish', 'Humpback_anglerfish', ['Angler fish']),
  // Sharks and rays
  c('Great white shark', 'Great_white_shark', ['Great white', 'White shark']),
  c('Hammerhead shark', 'Hammerhead_shark', ['Hammerhead']),
  c('Whale shark', 'Whale_shark'),
  c('Tiger shark', 'Tiger_shark'),
  c('Nurse shark', 'Nurse_shark'),
  c('Manta ray', 'Manta_ray', ['Manta']),
  c('Stingray', 'Stingray', ['Sting ray']),
  c('Spotted eagle ray', 'Spotted_eagle_ray', ['Eagle ray']),
  c('Sawfish', 'Sawfish'),
  // Coral and anemones
  c('Sea anemone', 'Heteractis_magnifica', ['Anemone']),
  c('Brain coral', 'Brain_coral'),
  c('Staghorn coral', 'Staghorn_coral'),
  c('Sea fan', 'Gorgonian', ['Gorgonian']),
  c('Mushroom coral', 'Fungiidae'),
  c('Sea sponge', 'Sponge', ['Sponge']),
  // Jellies
  c('Jellyfish', 'Jellyfish', ['Jelly']),
  c("Portuguese man o' war", "Portuguese_man_o'_war", ['Man o war', "Man o' war", 'Portuguese man of war']),
  // Octopus and relatives
  c('Octopus', 'Octopus'),
  c('Squid', 'Squid'),
  c('Cuttlefish', 'Cuttlefish'),
  c('Nautilus', 'Nautilus'),
  // Starfish and relatives
  c('Starfish', 'Starfish', ['Sea star']),
  c('Sea urchin', 'Sea_urchin', ['Urchin']),
  c('Sand dollar', 'Sand_dollar'),
  c('Sea cucumber', 'Thelenota_ananas'),
  // Snails, slugs and shells
  c('Nudibranch', 'Nudibranch', ['Sea slug']),
  c('Giant clam', 'Giant_clam', ['Clam']),
  c('Queen conch', 'Queen_conch', ['Conch']),
  // Crabs and shrimp
  c('Hermit crab', 'Hermit_crab'),
  c('Lobster', 'Lobster'),
  c('Mantis shrimp', 'Mantis_shrimp'),
  c('Cleaner shrimp', 'Lysmata_amboinensis'),
  c('Horseshoe crab', 'Horseshoe_crab'),
  // Turtles and mammals
  c('Sea turtle', 'Green_sea_turtle', ['Turtle', 'Green sea turtle']),
  c('Dolphin', 'Common_bottlenose_dolphin', ['Bottlenose dolphin']),
  c('Orca', 'Orca', ['Killer whale']),
  c('Humpback whale', 'Humpback_whale', ['Humpback']),
  c('Blue whale', 'Blue_whale'),
  c('Narwhal', 'Narwhal'),
  c('Sea otter', 'Sea_otter', ['Otter']),
  c('Seal', 'Harbor_seal', ['Harbour seal', 'Harbor seal']),
  c('Sea lion', 'California_sea_lion'),
  c('Walrus', 'Walrus'),
  c('Manatee', 'Manatee', ['Sea cow']),
]
