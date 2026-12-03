import type { GameDefinition, Place } from '../../game/types'
import { loadSkeleton } from './skeleton'

/** The commonly taught bones of the skeleton. Repeated bones (ribs, phalanges, vertebrae) count once. */
const boneNames: Place[] = [
  { id: 'cranium', name: 'Cranium', aliases: ['Skull'] },
  { id: 'mandible', name: 'Mandible', aliases: ['Jaw', 'Jawbone', 'Lower jaw'] },
  {
    id: 'vertebrae',
    name: 'Vertebrae',
    aliases: ['Vertebra', 'Spine', 'Vertebral column', 'Spinal column', 'Backbone'],
  },
  { id: 'clavicle', name: 'Clavicle', aliases: ['Collarbone', 'Collar bone'] },
  { id: 'scapula', name: 'Scapula', aliases: ['Shoulder blade'] },
  { id: 'sternum', name: 'Sternum', aliases: ['Breastbone', 'Breast bone'] },
  { id: 'ribs', name: 'Ribs', aliases: ['Rib', 'Rib cage', 'Ribcage'] },
  { id: 'humerus', name: 'Humerus' },
  { id: 'radius', name: 'Radius' },
  { id: 'ulna', name: 'Ulna' },
  { id: 'carpals', name: 'Carpals', aliases: ['Carpal', 'Carpal bones', 'Wrist bones'] },
  { id: 'metacarpals', name: 'Metacarpals', aliases: ['Metacarpal'] },
  { id: 'phalanges', name: 'Phalanges', aliases: ['Phalanx', 'Finger bones', 'Toe bones'] },
  { id: 'pelvis', name: 'Pelvis', aliases: ['Hip bone', 'Hip', 'Coxal bone', 'Innominate bone', 'Ilium'] },
  { id: 'sacrum', name: 'Sacrum' },
  { id: 'coccyx', name: 'Coccyx', aliases: ['Tailbone', 'Tail bone'] },
  { id: 'femur', name: 'Femur', aliases: ['Thigh bone', 'Thighbone'] },
  { id: 'patella', name: 'Patella', aliases: ['Kneecap', 'Knee cap'] },
  { id: 'tibia', name: 'Tibia', aliases: ['Shin bone', 'Shinbone'] },
  { id: 'fibula', name: 'Fibula' },
  { id: 'tarsals', name: 'Tarsals', aliases: ['Tarsal', 'Tarsal bones', 'Ankle bones'] },
  { id: 'metatarsals', name: 'Metatarsals', aliases: ['Metatarsal'] },
]

export const boneGames: GameDefinition[] = [
  {
    id: 'bones',
    title: 'Bones of the body',
    group: 'Human body',
    noun: 'bone',
    places: boneNames,
    board: { kind: 'map', load: loadSkeleton },
  },
]
