// Football, looked up by hand on 23 December 2026. The real app replaces this file with a daily feed.
// Results and fixtures: footballwebpages.co.uk (league pages), checked for the four default clubs against a second site.
// Kick-offs are UK times, which in December are the same as UTC.
window.FOOTBALL = {
  checked: '23 December 2026',
  source: { name: 'Football Web Pages', url: 'https://www.footballwebpages.co.uk/premier-league/fixtures-results' },
  // id: [name, league, main colour, second colour]
  clubs: {
    LIV: ['Liverpool', 'PL', '#b5121b', '#f3ead7'], NEW: ['Newcastle United', 'PL', '#17181a', '#f4f4f0'],
    HUL: ['Hull City', 'PL', '#e08a14', '#17181a'], WRE: ['Wrexham', 'CH', '#c0202b', '#f6f1e6'],
    ARS: ['Arsenal', 'PL', '#d01c26', '#f6f6f2'], AVL: ['Aston Villa', 'PL', '#6c1d3c', '#8fbfe0'],
    BOU: ['Bournemouth', 'PL', '#c3202c', '#151515'], BRE: ['Brentford', 'PL', '#cf2030', '#f6f6f2'],
    BHA: ['Brighton & Hove Albion', 'PL', '#1656a8', '#f6f6f2'], CHE: ['Chelsea', 'PL', '#1a3f9a', '#f6f6f2'],
    COV: ['Coventry City', 'PL', '#6db7e4', '#f6f6f2'], CRY: ['Crystal Palace', 'PL', '#1c4da0', '#c3202c'],
    EVE: ['Everton', 'PL', '#1b3f94', '#f6f6f2'], FUL: ['Fulham', 'PL', '#f4f4f0', '#17181a'],
    IPS: ['Ipswich Town', 'PL', '#2450a4', '#f6f6f2'], LEE: ['Leeds United', 'PL', '#f4f4f0', '#1d428a'],
    MCI: ['Manchester City', 'PL', '#79b4dd', '#f6f6f2'], MUN: ['Manchester United', 'PL', '#c81f27', '#17181a'],
    NFO: ['Nottingham Forest', 'PL', '#c8202c', '#f6f6f2'], SUN: ['Sunderland', 'PL', '#cc2030', '#f6f6f2'],
    TOT: ['Tottenham Hotspur', 'PL', '#f4f4f0', '#1a2350'],
    BIR: ['Birmingham City', 'CH', '#1e4ba0', '#f6f6f2'], BLB: ['Blackburn Rovers', 'CH', '#1f54a8', '#f6f6f2'],
    BOL: ['Bolton Wanderers', 'CH', '#f4f4f0', '#1c2f63'], BRC: ['Bristol City', 'CH', '#c9202b', '#f6f6f2'],
    BUR: ['Burnley', 'CH', '#6c1d3c', '#8fbfe0'], CAR: ['Cardiff City', 'CH', '#1f4ea5', '#f6f6f2'],
    CHA: ['Charlton Athletic', 'CH', '#c9202b', '#f6f6f2'], DER: ['Derby County', 'CH', '#f4f4f0', '#17181a'],
    LIN: ['Lincoln City', 'CH', '#c9202b', '#f6f6f2'], MID: ['Middlesbrough', 'CH', '#cf1f2b', '#f6f6f2'],
    MIL: ['Millwall', 'CH', '#1c2f63', '#f6f6f2'], NOR: ['Norwich City', 'CH', '#f0d21c', '#127a3c'],
    POR: ['Portsmouth', 'CH', '#1f4ea5', '#f6f6f2'], PNE: ['Preston North End', 'CH', '#f4f4f0', '#1c2f63'],
    QPR: ['Queens Park Rangers', 'CH', '#2458ae', '#f6f6f2'], SHU: ['Sheffield United', 'CH', '#cb202c', '#f6f6f2'],
    SOU: ['Southampton', 'CH', '#cb202c', '#f6f6f2'], STK: ['Stoke City', 'CH', '#c9202b', '#f6f6f2'],
    SWA: ['Swansea City', 'CH', '#f4f4f0', '#17181a'], WAT: ['Watford', 'CH', '#efd31e', '#17181a'],
    WBA: ['West Bromwich Albion', 'CH', '#1c2f63', '#f6f6f2'], WHU: ['West Ham United', 'CH', '#6c1d3c', '#8fbfe0'],
    WOL: ['Wolverhampton Wanderers', 'CH', '#e79a1c', '#17181a']
  },
  leagues: { PL: 'Premier League', CH: 'Championship' },
  // [date, home, home goals, away goals, away]
  results: [
    ['2026-12-19', 'LIV', 2, 1, 'TOT'], ['2026-12-19', 'BRE', 1, 4, 'NEW'], ['2026-12-19', 'MCI', 2, 1, 'HUL'], ['2026-12-19', 'WRE', 2, 1, 'QPR'],
    ['2026-12-19', 'BOU', 1, 1, 'COV'], ['2026-12-19', 'LEE', 3, 0, 'FUL'], ['2026-12-20', 'ARS', 3, 2, 'MUN'], ['2026-12-20', 'BHA', 4, 0, 'IPS'],
    ['2026-12-20', 'NFO', 2, 1, 'EVE'], ['2026-12-20', 'SUN', 2, 2, 'CRY'], ['2026-12-21', 'CHE', 0, 2, 'AVL'],
    ['2026-12-18', 'WBA', 2, 0, 'SHU'], ['2026-12-19', 'BIR', 0, 2, 'WHU'], ['2026-12-19', 'BRC', 1, 4, 'CAR'], ['2026-12-19', 'BUR', 3, 3, 'STK'],
    ['2026-12-19', 'DER', 1, 1, 'LIN'], ['2026-12-19', 'MID', 1, 0, 'POR'], ['2026-12-19', 'MIL', 1, 1, 'CHA'], ['2026-12-19', 'NOR', 3, 1, 'WOL'],
    ['2026-12-19', 'SOU', 3, 2, 'BLB'], ['2026-12-19', 'SWA', 1, 1, 'PNE'], ['2026-12-19', 'WAT', 3, 2, 'BOL']
  ],
  // [kick-off in UTC, home, away]
  fixtures: [
    ['2026-12-26T12:30Z', 'AVL', 'LEE'], ['2026-12-26T15:00Z', 'EVE', 'SUN'], ['2026-12-26T15:00Z', 'FUL', 'BHA'], ['2026-12-26T17:30Z', 'HUL', 'LIV'],
    ['2026-12-26T15:00Z', 'IPS', 'BRE'], ['2026-12-26T20:00Z', 'NEW', 'MCI'], ['2026-12-26T15:00Z', 'TOT', 'BOU'], ['2026-12-27T14:00Z', 'COV', 'CHE'],
    ['2026-12-27T19:00Z', 'CRY', 'ARS'], ['2026-12-27T16:30Z', 'MUN', 'NFO'], ['2026-12-29T20:15Z', 'EVE', 'MCI'], ['2026-12-29T19:30Z', 'HUL', 'LEE'],
    ['2026-12-29T19:30Z', 'TOT', 'BHA'], ['2026-12-30T20:15Z', 'AVL', 'LIV'], ['2026-12-30T19:30Z', 'COV', 'BRE'], ['2026-12-30T19:30Z', 'CRY', 'BOU'],
    ['2026-12-30T19:30Z', 'FUL', 'ARS'], ['2026-12-30T20:15Z', 'IPS', 'CHE'], ['2026-12-30T19:30Z', 'MUN', 'SUN'], ['2026-12-30T19:30Z', 'NEW', 'NFO'],
    ['2026-12-26T12:30Z', 'BOL', 'BUR'], ['2026-12-26T12:30Z', 'SHU', 'MID'], ['2026-12-26T15:00Z', 'BLB', 'BIR'], ['2026-12-26T15:00Z', 'CAR', 'MIL'],
    ['2026-12-26T15:00Z', 'CHA', 'SOU'], ['2026-12-26T15:00Z', 'LIN', 'WBA'], ['2026-12-26T15:00Z', 'POR', 'WAT'], ['2026-12-26T15:00Z', 'PNE', 'DER'],
    ['2026-12-26T15:00Z', 'QPR', 'BRC'], ['2026-12-26T15:00Z', 'STK', 'WRE'], ['2026-12-26T15:00Z', 'WHU', 'NOR'], ['2026-12-26T15:00Z', 'WOL', 'SWA'],
    ['2026-12-29T18:00Z', 'WRE', 'BLB'], ['2026-12-29T19:45Z', 'BRC', 'STK'], ['2026-12-29T19:45Z', 'BUR', 'LIN'], ['2026-12-29T19:45Z', 'DER', 'SHU'],
    ['2026-12-29T19:45Z', 'MID', 'BOL'], ['2026-12-29T19:45Z', 'MIL', 'POR'], ['2026-12-29T19:45Z', 'NOR', 'CHA'], ['2026-12-29T19:45Z', 'SWA', 'QPR'],
    ['2026-12-29T19:45Z', 'WAT', 'WOL'], ['2026-12-29T19:45Z', 'WBA', 'PNE'], ['2026-12-29T20:00Z', 'BIR', 'CAR'], ['2026-12-29T20:15Z', 'SOU', 'WHU'],
    ['2027-01-01T15:00Z', 'WRE', 'BOL'], ['2027-01-02T15:00Z', 'LIV', 'COV'], ['2027-01-02T15:00Z', 'SUN', 'HUL']
  ]
};
