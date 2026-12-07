/**
 * China's dynasties in order, with the years they ruled and, for the ones that
 * shared the country, the age they belong to. One row per age, south before north.
 */
export const dynasties: [name: string, years: string, age?: string, aliases?: string[]][][] = [
  [
    ['Xia', '2070–1600 BC'],
    ['Shang', '1600–1046 BC', undefined, ['Yin']],
    ['Zhou', '1046–256 BC', undefined, ['Western Zhou', 'Eastern Zhou']],
    ['Qin', '221–206 BC'],
  ],
  [
    ['Han', '206 BC–AD 220', undefined, ['Western Han', 'Eastern Han']],
    ['Xin', 'AD 9–23'],
    ['Cao Wei', '220–266', 'Three Kingdoms', ['Wei']],
    ['Shu Han', '221–263', 'Three Kingdoms', ['Shu']],
    ['Eastern Wu', '222–280', 'Three Kingdoms', ['Wu', 'Sun Wu']],
  ],
  [
    ['Jin', '266–420', undefined, ['Western Jin', 'Eastern Jin', 'Sima Jin']],
    ['Liu Song', '420–479', 'Southern dynasties'],
    ['Southern Qi', '479–502', 'Southern dynasties'],
    ['Liang', '502–557', 'Southern dynasties', ['Southern Liang']],
    ['Chen', '557–589', 'Southern dynasties'],
  ],
  [
    ['Northern Wei', '386–535', 'Northern dynasties'],
    ['Eastern Wei', '534–550', 'Northern dynasties'],
    ['Western Wei', '535–557', 'Northern dynasties'],
    ['Northern Qi', '550–577', 'Northern dynasties'],
    ['Northern Zhou', '557–581', 'Northern dynasties'],
  ],
  [
    ['Sui', '581–618'],
    ['Tang', '618–907'],
    ['Later Liang', '907–923', 'Five Dynasties'],
    ['Later Tang', '923–937', 'Five Dynasties'],
    ['Later Jin', '936–947', 'Five Dynasties'],
  ],
  [
    ['Later Han', '947–951', 'Five Dynasties'],
    ['Later Zhou', '951–960', 'Five Dynasties'],
    ['Liao', '916–1125', undefined, ['Khitan']],
    ['Song', '960–1279', undefined, ['Northern Song', 'Southern Song']],
    ['Western Xia', '1038–1227', undefined, ['Tangut', 'Xi Xia']],
  ],
  [
    ['Jurchen Jin', '1115–1234', undefined, ['Jurchen', 'Later Jin of the Jurchens']],
    ['Yuan', '1271–1368', undefined, ['Mongol']],
    ['Ming', '1368–1644'],
    ['Qing', '1644–1912', undefined, ['Manchu']],
  ],
]
