/** Every US president, in order of first term: [name, terms (numbers), year first inaugurated, extra aliases]. */
export const presidents: [string, number[], number, string[]?][] = [
  ['George Washington', [1], 1789],
  ['John Adams', [2], 1797],
  ['Thomas Jefferson', [3], 1801],
  ['James Madison', [4], 1809],
  ['James Monroe', [5], 1817],
  ['John Quincy Adams', [6], 1825, ['JQA']],
  ['Andrew Jackson', [7], 1829],
  ['Martin Van Buren', [8], 1837, ['Van Buren']],
  ['William Henry Harrison', [9], 1841],
  ['John Tyler', [10], 1841],
  ['James K. Polk', [11], 1845],
  ['Zachary Taylor', [12], 1849],
  ['Millard Fillmore', [13], 1850],
  ['Franklin Pierce', [14], 1853],
  ['James Buchanan', [15], 1857],
  ['Abraham Lincoln', [16], 1861, ['Abe Lincoln']],
  ['Andrew Johnson', [17], 1865],
  ['Ulysses S. Grant', [18], 1869],
  ['Rutherford B. Hayes', [19], 1877],
  ['James A. Garfield', [20], 1881],
  ['Chester A. Arthur', [21], 1881],
  ['Grover Cleveland', [22, 24], 1885],
  ['Benjamin Harrison', [23], 1889],
  ['William McKinley', [25], 1897],
  ['Theodore Roosevelt', [26], 1901, ['Teddy Roosevelt', 'TR']],
  ['William Howard Taft', [27], 1909],
  ['Woodrow Wilson', [28], 1913],
  ['Warren G. Harding', [29], 1921],
  ['Calvin Coolidge', [30], 1923],
  ['Herbert Hoover', [31], 1929],
  ['Franklin D. Roosevelt', [32], 1933, ['FDR']],
  ['Harry S. Truman', [33], 1945],
  ['Dwight D. Eisenhower', [34], 1953, ['Ike']],
  ['John F. Kennedy', [35], 1961, ['JFK']],
  ['Lyndon B. Johnson', [36], 1963, ['LBJ']],
  ['Richard Nixon', [37], 1969, ['Richard M. Nixon']],
  ['Gerald Ford', [38], 1974, ['Gerald R. Ford']],
  ['Jimmy Carter', [39], 1977],
  ['Ronald Reagan', [40], 1981],
  ['George H. W. Bush', [41], 1989, ['Bush Sr', 'George Bush Sr', 'George Bush Senior', 'Bush Senior']],
  ['Bill Clinton', [42], 1993],
  ['George W. Bush', [43], 2001, ['Bush Jr', 'George Bush Jr', 'George Bush Junior', 'Bush Junior']],
  ['Barack Obama', [44], 2009],
  ['Donald Trump', [45, 47], 2017],
  ['Joe Biden', [46], 2021],
]

/** Accepted spellings: the full name, the name without middle initials, and the surname when only one president has it. */
export function aliasesFor(name: string, extra: string[] = []): string[] {
  const surname = (n: string) => n.split(' ').slice(-1)[0]
  const plain = (n: string) => `${n.split(' ')[0]} ${surname(n)}`
  const unique = (key: (n: string) => string) => presidents.filter(([n]) => key(n) === key(name)).length === 1
  const out = new Set(extra)
  // "John Adams" is a president in his own right, so John Quincy Adams doesn't get it.
  if (unique(plain) && !presidents.some(([n]) => n !== name && n === plain(name))) out.add(plain(name))
  if (unique(surname)) out.add(surname(name))
  out.delete(name)
  return [...out]
}
