import type { Place } from '../../game/types'

/** The twelve cranial nerves in order, each with a short note on what it does. */
export const nerves: [numeral: string, name: string, job: string, aliases?: string[]][] = [
  ['I', 'Olfactory', 'Smell'],
  ['II', 'Optic', 'Sight'],
  ['III', 'Oculomotor', 'Eye and eyelid'],
  ['IV', 'Trochlear', 'Eye, down and in'],
  ['V', 'Trigeminal', 'Face and jaw'],
  ['VI', 'Abducens', 'Eye, outward', ['Abducent']],
  ['VII', 'Facial', 'Face and taste'],
  ['VIII', 'Vestibulocochlear', 'Hearing, balance', ['Auditory', 'Acoustic', 'Statoacoustic']],
  ['IX', 'Glossopharyngeal', 'Throat'],
  ['X', 'Vagus', 'Heart and gut'],
  ['XI', 'Accessory', 'Neck, shoulders', ['Spinal accessory']],
  ['XII', 'Hypoglossal', 'Tongue'],
]

export const nervePlaces: Place[] = nerves.map(([, name, , aliases = []]) => ({
  id: name.toLowerCase(),
  name: `${name} nerve`,
  aliases: [name, ...aliases, ...aliases.map((a) => `${a} nerve`)],
}))
