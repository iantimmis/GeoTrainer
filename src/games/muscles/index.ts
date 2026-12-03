import type { GameDefinition, Place } from '../../game/types'
import { loadBody } from './body'

/** Major surface muscles, front and back. Muscle groups (quadriceps, hamstrings, adductors) count as one. */
const muscleNames: Place[] = [
  { id: 'sternocleidomastoid', name: 'Sternocleidomastoid', aliases: ['SCM'] },
  { id: 'trapezius', name: 'Trapezius', aliases: ['Traps', 'Trap'] },
  { id: 'deltoid', name: 'Deltoid', aliases: ['Deltoids', 'Delts', 'Delt'] },
  { id: 'pectoralis-major', name: 'Pectoralis major', aliases: ['Pectoralis', 'Pecs', 'Pec', 'Pectorals'] },
  { id: 'biceps', name: 'Biceps', aliases: ['Biceps brachii', 'Bicep'] },
  { id: 'triceps', name: 'Triceps', aliases: ['Triceps brachii', 'Tricep'] },
  { id: 'brachioradialis', name: 'Brachioradialis' },
  { id: 'serratus-anterior', name: 'Serratus anterior', aliases: ['Serratus'] },
  { id: 'rectus-abdominis', name: 'Rectus abdominis', aliases: ['Abs', 'Abdominals', 'Six pack'] },
  { id: 'external-oblique', name: 'External oblique', aliases: ['Obliques', 'Oblique', 'External obliques'] },
  { id: 'latissimus-dorsi', name: 'Latissimus dorsi', aliases: ['Lats', 'Lat', 'Latissimus'] },
  { id: 'gluteus-maximus', name: 'Gluteus maximus', aliases: ['Glutes', 'Glute', 'Gluteus'] },
  { id: 'quadriceps', name: 'Quadriceps', aliases: ['Quads', 'Quad', 'Quadriceps femoris'] },
  { id: 'sartorius', name: 'Sartorius' },
  { id: 'adductors', name: 'Adductors', aliases: ['Adductor', 'Adductor longus', 'Inner thigh'] },
  { id: 'hamstrings', name: 'Hamstrings', aliases: ['Hamstring', 'Hammies'] },
  { id: 'tibialis-anterior', name: 'Tibialis anterior', aliases: ['Tibialis', 'Shin muscle'] },
  { id: 'gastrocnemius', name: 'Gastrocnemius', aliases: ['Calf', 'Calves', 'Gastroc'] },
  { id: 'soleus', name: 'Soleus' },
]

export const muscleGames: GameDefinition[] = [
  {
    id: 'muscles',
    title: 'Muscles of the body',
    group: 'Human body',
    noun: 'muscle',
    places: muscleNames,
    board: { kind: 'map', load: loadBody },
  },
]
