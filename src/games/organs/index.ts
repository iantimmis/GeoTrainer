import type { GameDefinition, Place } from '../../game/types'
import { loadOrgans } from './body'

const organNames: Place[] = [
  { id: 'brain', name: 'Brain' },
  { id: 'thyroid', name: 'Thyroid', aliases: ['Thyroid gland'] },
  { id: 'trachea', name: 'Trachea', aliases: ['Windpipe', 'Wind pipe'] },
  { id: 'lungs', name: 'Lungs', aliases: ['Lung'] },
  { id: 'heart', name: 'Heart' },
  { id: 'liver', name: 'Liver' },
  { id: 'gallbladder', name: 'Gallbladder', aliases: ['Gall bladder'] },
  { id: 'stomach', name: 'Stomach' },
  { id: 'spleen', name: 'Spleen' },
  { id: 'pancreas', name: 'Pancreas' },
  { id: 'kidneys', name: 'Kidneys', aliases: ['Kidney'] },
  { id: 'small-intestine', name: 'Small intestine', aliases: ['Small intestines', 'Small bowel'] },
  { id: 'large-intestine', name: 'Large intestine', aliases: ['Large intestines', 'Colon', 'Large bowel'] },
  { id: 'appendix', name: 'Appendix' },
  { id: 'bladder', name: 'Bladder', aliases: ['Urinary bladder'] },
]

export const organGames: GameDefinition[] = [
  {
    id: 'organs',
    title: 'Organs of the body',
    group: 'Human body',
    noun: 'organ',
    places: organNames,
    board: { kind: 'map', load: loadOrgans },
  },
]
