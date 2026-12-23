import { controlsStyle } from '../app/flags'
import { hrefFor } from '../app/router'
import { describeLevel, levels, modes, modesFor, type Level, type Mode } from '../game/modes'
import { getRecord, type Medal } from '../game/records'
import { goalOf, type GameDefinition } from '../game/types'
import { isWhole, regionsOf, unitOf } from '../games'
import { metaOf } from '../games/catalog'
import { coverageFor, medalsFor, roundMedalHows } from '../games/medals'
import { Dropdown, type DropdownOption } from './Dropdown'
import { MedalIcon } from './MedalIcon'
import './RunControls.css'

interface Props {
  game: GameDefinition
  mode: Mode
  level: Level
  /** While a run is live the choice is locked and shown as a label. */
  locked: boolean
}

const MEDAL_OF: Record<Level, string> = { easy: 'Bronze', normal: 'Silver', hard: 'Gold' }

const MODE_VERB: Record<Mode, string> = {
  type: 'typing',
  click: 'clicking',
  drag: 'dragging',
  choice: 'picking from four',
  outline: 'naming outlines',
  recall: 'memory alone',
  blank: 'filling a blank map',
}

const KEYS: { medal: Medal; name: string; how: string }[] = [
  { medal: 'easy', name: 'Bronze', how: 'Finish on Easy' },
  { medal: 'normal', name: 'Silver', how: 'Finish on Normal' },
  { medal: 'hard', name: 'Gold', how: 'Finish on Hard' },
  { medal: 'star', name: 'Star', how: 'No misses' },
]

/** "N. America" reads as "North America" in a sentence. */
const spelled = (label: string) => label.replace(/^N\. /, 'North ').replace(/^S\. /, 'South ')

/** What the region picker is headed: Region for continents, else the family's own unit, e.g. Country. */
const pickerLabel = (game: GameDefinition) => {
  const unit = unitOf(game)
  return unit === 'continent' ? 'Region' : unit[0].toUpperCase() + unit.slice(1)
}

function useChoices({ game, mode, level }: Props) {
  const go = (next: { gameId?: string; mode?: Mode; level?: Level }) =>
    window.location.replace(
      hrefFor({ name: 'play', gameId: next.gameId ?? game.id, mode: next.mode ?? mode, level: next.level ?? level }),
    )
  const regions = regionsOf(game)
  const offered = modes.filter((m) => modesFor(game.board).includes(m.id))
  const medals = medalsFor(metaOf(game))
  // A tour moves through its games by itself, so it has no region picker.
  const family = regions.length > 1 && !game.region?.tour
  const pictures =
    game.board.kind === 'gallery' && (game.board.photos ? ('photos' as const) : !!game.board.picturesByLevel)
  const units = `${unitOf(game)}s`

  /** What a level's medal needs, or that it is won. */
  const medalStatus = (l: Level) => {
    if (medals.has(l)) return `${MEDAL_OF[l]} won.`
    const cover = coverageFor(metaOf(game), l)
    if (cover && cover.done > 0) return `${cover.done} of ${cover.of} ${units} have ${MEDAL_OF[l].toLowerCase()}.`
    return `Finish it for ${MEDAL_OF[l].toLowerCase()}.`
  }

  const regionOptions: DropdownOption[] = regions.map((g) => ({
    id: g.id,
    label: g.title,
    content: (
      <span className="choice-row">
        <span className="choice-name">{g.region?.label}</span>
        <span className="choice-count tabular">{g.places.length}</span>
      </span>
    ),
  }))
  const modeOptions: DropdownOption[] = offered.map((m) => ({
    id: m.id,
    label: `${m.label}: ${m.blurb}`,
    content: (
      <>
        <span className="choice-name">{m.label}</span>
        <span className="choice-note">{m.blurb}</span>
      </>
    ),
  }))
  const levelOptions: DropdownOption[] = levels.map((l) => {
    const record = getRecord(game.id, mode, l.id, goalOf(game))
    return {
      id: l.id,
      label: `${l.label}: ${describeLevel(l.id, mode, pictures)} ${medalStatus(l.id)}`,
      content: (
        <span className="choice-level">
          <MedalIcon medal={l.id} won={medals.has(l.id)} />
          <span className="choice-name">{l.label}</span>
          <span className={`choice-best tabular${record ? '' : ' is-empty'}`}>
            {record ? `${record.correct}/${record.total}` : 'No best'}
          </span>
          <span className="choice-note">
            {describeLevel(l.id, mode, pictures)} {medalStatus(l.id)}
          </span>
        </span>
      ),
    }
  })
  return { go, regions, family, pictures, offered, medals, medalStatus, regionOptions, modeOptions, levelOptions }
}

/**
 * The medals in one line, your progress and a "How medals work" link that opens
 * the full legend, so the rules don't push the game down the page.
 */
export function MedalDetails({
  game,
  medals,
  family = false,
}: {
  game: GameDefinition
  medals: ReadonlySet<Medal>
  family?: boolean
}) {
  return (
    <details className="medal-details">
      <summary className="medal-summary">
        <span className="medal-summary-icons" aria-hidden="true">
          {KEYS.map(({ medal }) => (
            <MedalIcon key={medal} medal={medal} won={medals.has(medal)} size="sm" />
          ))}
        </span>
        <span className="medal-summary-count tabular">{medals.size} of 4 medals</span>
        <span className="medal-summary-how">How medals work</span>
      </summary>
      <MedalLegend game={game} medals={medals} />
      <WorldNote game={game} show={family} />
    </details>
  )
}

/** Each medal named, with how it is won or that it is. */
function MedalLegend({ game, medals }: { game: GameDefinition; medals: ReadonlySet<Medal> }) {
  const hows = roundMedalHows(metaOf(game))
  return (
    <ul className="medal-legend" aria-label="Medals">
      {KEYS.map(({ medal, name, how: levelHow }) => {
        const how = hows?.[medal] ?? levelHow
        const won = medals.has(medal)
        const cover = medal === 'star' ? undefined : coverageFor(metaOf(game), medal)
        return (
          <li key={medal} className={`medal-key${won ? ' is-won' : ''}`}>
            <MedalIcon medal={medal} won={won} />
            <span className="medal-key-name">{name}</span>
            <span className="medal-key-how">
              {won ? 'Won' : cover && cover.done > 0 ? `${how}: ${cover.done} of ${cover.of} ${unitOf(game)}s` : how}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/** Parts add up to the whole (World, All) rather than to more medals. */
function WorldNote({ game, show }: { game: GameDefinition; show: boolean }) {
  // A family with no whole (one game per country) has nothing to add up to.
  if (!show || !regionsOf(game).some(isWhole)) return null
  const whole = regionsOf(game).find(isWhole)?.region?.label === 'World' ? 'the World' : 'All'
  const unit = unitOf(game)
  return (
    <p className="world-note">
      Finish {whole} on a difficulty and every {unit} gets that medal too. Finish every {unit} and {whole} gets it.
    </p>
  )
}

/** "Name the world by clicking places on Easy": three words you can change, then the medals and how to win them. */
function SentenceControls(props: Props) {
  const { game, mode, level } = props
  const { go, family, pictures, medals, regionOptions, modeOptions, levelOptions } = useChoices(props)
  const region =
    game.region?.phrase ??
    (game.region?.label === 'World'
      ? `every ${game.noun} in the world`
      : game.region?.label === 'All'
        ? `every ${game.noun}`
        : spelled(game.region?.label ?? ''))
  return (
    <div className="run-controls">
      <div className="choice-sentence">
        Name{' '}
        {family ? (
          <Dropdown
            name={pickerLabel(game)}
            value={region}
            options={regionOptions}
            selected={game.id}
            onSelect={(id) => go({ gameId: id })}
            buttonClassName="choice-word"
            wide
          />
        ) : (
          (game.region?.tour && game.region.phrase) || `every ${game.noun}`
        )}{' '}
        by{' '}
        <Dropdown
          name="Mode"
          value={MODE_VERB[mode]}
          options={modeOptions}
          selected={mode}
          onSelect={(id) => go({ mode: id as Mode })}
          buttonClassName="choice-word"
          wide
        />{' '}
        on{' '}
        <Dropdown
          name="Difficulty"
          value={levels.find((l) => l.id === level)?.label}
          options={levelOptions}
          selected={level}
          onSelect={(id) => go({ level: id as Level })}
          buttonClassName="choice-word"
          wide
        />
      </div>
      <p className="choice-rules">
        {modes.find((m) => m.id === mode)?.blurb} {describeLevel(level, mode, pictures)}
      </p>
      <MedalDetails game={game} medals={medals} family={family} />
    </div>
  )
}

/** Region, Mode and Difficulty as three labelled pickers in a row, with the medals in one line underneath. */
function PickerControls(props: Props) {
  const { game, mode, level } = props
  const { go, family, pictures, offered, medals, regionOptions, modeOptions, levelOptions } = useChoices(props)
  return (
    <div className="run-controls">
      <div className={`choice-pickers${family ? ' has-region' : ''}`}>
        {family && (
          <div className="choice-picker">
            <span className="choice-picker-label" aria-hidden="true">
              {pickerLabel(game)}
            </span>
            <Dropdown
              name={pickerLabel(game)}
              value={<span className="choice-value">{game.region?.label}</span>}
              options={regionOptions}
              selected={game.id}
              onSelect={(id) => go({ gameId: id })}
              buttonClassName="choice-box"
              wide
            />
          </div>
        )}
        <div className="choice-picker">
          <span className="choice-picker-label" aria-hidden="true">
            Mode
          </span>
          <Dropdown
            name="Mode"
            value={<span className="choice-value">{offered.find((m) => m.id === mode)?.label}</span>}
            options={modeOptions}
            selected={mode}
            onSelect={(id) => go({ mode: id as Mode })}
            buttonClassName="choice-box"
            wide
          />
        </div>
        <div className="choice-picker">
          <span className="choice-picker-label" aria-hidden="true">
            Difficulty
          </span>
          <Dropdown
            name="Difficulty"
            value={
              <>
                <MedalIcon medal={level} won={medals.has(level)} size="sm" />
                <span className="choice-value">{levels.find((l) => l.id === level)?.label}</span>
              </>
            }
            options={levelOptions}
            selected={level}
            onSelect={(id) => go({ level: id as Level })}
            buttonClassName="choice-box"
            wide
          />
        </div>
      </div>
      <p className="choice-rules">
        {modes.find((m) => m.id === mode)?.blurb} {describeLevel(level, mode, pictures)}
      </p>
      <p className="medal-line">
        <span className="medal-line-icons" aria-hidden="true">
          {KEYS.map(({ medal }) => (
            <MedalIcon key={medal} medal={medal} won={medals.has(medal)} size="sm" />
          ))}
        </span>
        <span>
          {medals.size} of 4 medals. Finish a difficulty to win its medal: bronze on Easy, silver on Normal, gold on
          Hard. Finish without a wrong pick for the star.
        </span>
      </p>
      <WorldNote game={game} show={family} />
    </div>
  )
}

/** Region, mode and difficulty, chosen on the game page; which design shows is set by a flag. */
export function RunControls(props: Props) {
  if (props.locked) {
    const region = props.game.region && regionsOf(props.game).length > 1 ? props.game.region.label : undefined
    return (
      <ul className="run-chips" aria-label="This run">
        {region && <li className="run-chip">{region}</li>}
        <li className="run-chip">{modes.find((m) => m.id === props.mode)?.label}</li>
        <li className="run-chip">
          <MedalIcon medal={props.level} won={medalsFor(metaOf(props.game)).has(props.level)} size="sm" />
          {levels.find((l) => l.id === props.level)?.label}
        </li>
      </ul>
    )
  }
  return controlsStyle() === 'pickers' ? <PickerControls {...props} /> : <SentenceControls {...props} />
}
