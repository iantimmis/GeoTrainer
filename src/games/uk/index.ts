import { geoConicEqualArea } from 'd3-geo'
import type { FeatureCollection } from 'geojson'
import type { GameDefinition, Place } from '../../game/types'
import { loadRegionMap } from '../regionMap'

const UNITED_KINGDOM = '826'

/**
 * England's ceremonial counties (with the City of London in Greater London),
 * Scotland's council areas, Wales's preserved counties and Northern Ireland's
 * six counties.
 */
export const ukPlaces: Place[] = [
  // England
  { id: 'bedfordshire', name: 'Bedfordshire', hint: 'England' },
  { id: 'berkshire', name: 'Berkshire', hint: 'England' },
  { id: 'bristol', name: 'Bristol', hint: 'England', aliases: ['City of Bristol'] },
  { id: 'buckinghamshire', name: 'Buckinghamshire', hint: 'England' },
  { id: 'cambridgeshire', name: 'Cambridgeshire', hint: 'England' },
  { id: 'cheshire', name: 'Cheshire', hint: 'England' },
  { id: 'cornwall', name: 'Cornwall', hint: 'England' },
  { id: 'cumbria', name: 'Cumbria', hint: 'England' },
  { id: 'derbyshire', name: 'Derbyshire', hint: 'England' },
  { id: 'devon', name: 'Devon', hint: 'England' },
  { id: 'dorset', name: 'Dorset', hint: 'England' },
  { id: 'durham', name: 'Durham', hint: 'England', aliases: ['County Durham', 'Co. Durham'] },
  {
    id: 'east-riding-of-yorkshire',
    name: 'East Riding of Yorkshire',
    hint: 'England',
    aliases: ['East Yorkshire', 'East Riding'],
  },
  { id: 'east-sussex', name: 'East Sussex', hint: 'England' },
  { id: 'essex', name: 'Essex', hint: 'England' },
  { id: 'gloucestershire', name: 'Gloucestershire', hint: 'England' },
  { id: 'greater-london', name: 'Greater London', hint: 'England', aliases: ['London'] },
  { id: 'greater-manchester', name: 'Greater Manchester', hint: 'England' },
  { id: 'hampshire', name: 'Hampshire', hint: 'England' },
  { id: 'herefordshire', name: 'Herefordshire', hint: 'England' },
  { id: 'hertfordshire', name: 'Hertfordshire', hint: 'England' },
  { id: 'isle-of-wight', name: 'Isle of Wight', hint: 'England' },
  { id: 'kent', name: 'Kent', hint: 'England' },
  { id: 'lancashire', name: 'Lancashire', hint: 'England' },
  { id: 'leicestershire', name: 'Leicestershire', hint: 'England' },
  { id: 'lincolnshire', name: 'Lincolnshire', hint: 'England' },
  { id: 'merseyside', name: 'Merseyside', hint: 'England' },
  { id: 'norfolk', name: 'Norfolk', hint: 'England' },
  { id: 'north-yorkshire', name: 'North Yorkshire', hint: 'England' },
  { id: 'northamptonshire', name: 'Northamptonshire', hint: 'England' },
  { id: 'northumberland', name: 'Northumberland', hint: 'England' },
  { id: 'nottinghamshire', name: 'Nottinghamshire', hint: 'England' },
  { id: 'oxfordshire', name: 'Oxfordshire', hint: 'England' },
  { id: 'rutland', name: 'Rutland', hint: 'England' },
  { id: 'shropshire', name: 'Shropshire', hint: 'England' },
  { id: 'somerset', name: 'Somerset', hint: 'England' },
  { id: 'south-yorkshire', name: 'South Yorkshire', hint: 'England' },
  { id: 'staffordshire', name: 'Staffordshire', hint: 'England' },
  { id: 'suffolk', name: 'Suffolk', hint: 'England' },
  { id: 'surrey', name: 'Surrey', hint: 'England' },
  { id: 'tyne-and-wear', name: 'Tyne and Wear', hint: 'England' },
  { id: 'warwickshire', name: 'Warwickshire', hint: 'England' },
  { id: 'west-midlands', name: 'West Midlands', hint: 'England' },
  { id: 'west-sussex', name: 'West Sussex', hint: 'England' },
  { id: 'west-yorkshire', name: 'West Yorkshire', hint: 'England' },
  { id: 'wiltshire', name: 'Wiltshire', hint: 'England' },
  { id: 'worcestershire', name: 'Worcestershire', hint: 'England' },
  // Scotland
  { id: 'aberdeen-city', name: 'Aberdeen City', hint: 'Scotland', aliases: ['Aberdeen'] },
  { id: 'aberdeenshire', name: 'Aberdeenshire', hint: 'Scotland' },
  { id: 'angus', name: 'Angus', hint: 'Scotland' },
  { id: 'argyll-and-bute', name: 'Argyll and Bute', hint: 'Scotland', aliases: ['Argyll'] },
  { id: 'city-of-edinburgh', name: 'City of Edinburgh', hint: 'Scotland', aliases: ['Edinburgh'] },
  { id: 'clackmannanshire', name: 'Clackmannanshire', hint: 'Scotland' },
  { id: 'dumfries-and-galloway', name: 'Dumfries and Galloway', hint: 'Scotland' },
  { id: 'dundee-city', name: 'Dundee City', hint: 'Scotland', aliases: ['Dundee'] },
  { id: 'east-ayrshire', name: 'East Ayrshire', hint: 'Scotland' },
  { id: 'east-dunbartonshire', name: 'East Dunbartonshire', hint: 'Scotland' },
  { id: 'east-lothian', name: 'East Lothian', hint: 'Scotland' },
  { id: 'east-renfrewshire', name: 'East Renfrewshire', hint: 'Scotland' },
  { id: 'falkirk', name: 'Falkirk', hint: 'Scotland' },
  { id: 'fife', name: 'Fife', hint: 'Scotland' },
  { id: 'glasgow-city', name: 'Glasgow City', hint: 'Scotland', aliases: ['Glasgow'] },
  { id: 'highland', name: 'Highland', hint: 'Scotland', aliases: ['Highlands'] },
  { id: 'inverclyde', name: 'Inverclyde', hint: 'Scotland' },
  { id: 'midlothian', name: 'Midlothian', hint: 'Scotland' },
  { id: 'moray', name: 'Moray', hint: 'Scotland' },
  {
    id: 'na-h-eileanan-siar',
    name: 'Na h-Eileanan Siar',
    hint: 'Scotland',
    aliases: ['Western Isles', 'Outer Hebrides', 'Eilean Siar'],
  },
  { id: 'north-ayrshire', name: 'North Ayrshire', hint: 'Scotland' },
  { id: 'north-lanarkshire', name: 'North Lanarkshire', hint: 'Scotland' },
  { id: 'orkney', name: 'Orkney', hint: 'Scotland', aliases: ['Orkney Islands'] },
  { id: 'perth-and-kinross', name: 'Perth and Kinross', hint: 'Scotland', aliases: ['Perthshire'] },
  { id: 'renfrewshire', name: 'Renfrewshire', hint: 'Scotland' },
  { id: 'scottish-borders', name: 'Scottish Borders', hint: 'Scotland', aliases: ['Borders', 'The Borders'] },
  { id: 'shetland-islands', name: 'Shetland Islands', hint: 'Scotland', aliases: ['Shetland'] },
  { id: 'south-ayrshire', name: 'South Ayrshire', hint: 'Scotland' },
  { id: 'south-lanarkshire', name: 'South Lanarkshire', hint: 'Scotland' },
  { id: 'stirling', name: 'Stirling', hint: 'Scotland' },
  { id: 'west-dunbartonshire', name: 'West Dunbartonshire', hint: 'Scotland' },
  { id: 'west-lothian', name: 'West Lothian', hint: 'Scotland' },
  // Wales
  { id: 'clwyd', name: 'Clwyd', hint: 'Wales' },
  { id: 'dyfed', name: 'Dyfed', hint: 'Wales' },
  { id: 'gwent', name: 'Gwent', hint: 'Wales' },
  { id: 'gwynedd', name: 'Gwynedd', hint: 'Wales' },
  { id: 'mid-glamorgan', name: 'Mid Glamorgan', hint: 'Wales' },
  { id: 'powys', name: 'Powys', hint: 'Wales' },
  { id: 'south-glamorgan', name: 'South Glamorgan', hint: 'Wales' },
  { id: 'west-glamorgan', name: 'West Glamorgan', hint: 'Wales' },
  // Northern Ireland
  { id: 'antrim', name: 'Antrim', hint: 'Northern Ireland', aliases: ['County Antrim'] },
  { id: 'armagh', name: 'Armagh', hint: 'Northern Ireland', aliases: ['County Armagh'] },
  { id: 'down', name: 'Down', hint: 'Northern Ireland', aliases: ['County Down'] },
  { id: 'fermanagh', name: 'Fermanagh', hint: 'Northern Ireland', aliases: ['County Fermanagh'] },
  {
    id: 'londonderry',
    name: 'Londonderry',
    hint: 'Northern Ireland',
    aliases: ['Derry', 'County Londonderry', 'County Derry', 'County Londonderry'],
  },
  { id: 'tyrone', name: 'Tyrone', hint: 'Northern Ireland', aliases: ['County Tyrone'] },
]

export const ukGames: GameDefinition[] = [
  {
    id: 'uk',
    title: 'UK counties',
    group: 'Geography',
    noun: 'county',
    places: ukPlaces,
    board: {
      kind: 'map',
      load: async () => {
        const { default: regions } = await import('../../data/regions-gb.json')
        const projection = geoConicEqualArea().parallels([50, 58]).rotate([3, 0])
        return loadRegionMap(regions as unknown as FeatureCollection, projection, UNITED_KINGDOM)
      },
    },
  },
]
